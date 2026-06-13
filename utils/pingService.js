const https = require('https'); 
const axios = require('axios');
const prisma = require('../prismaClient');

// 1. 🚨 DOWN Alert එක යවන function එක
const sendDiscordAlert = async (monitor, errorMsg) => {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return;

  const embedData = {
    embeds: [
      {
        title: `🚨 WEBSITE DOWN: ${monitor.name}`,
        description: `Our automated monitor detected that [${monitor.name}](${monitor.url}) is currently offline.`,
        color: 15158332, // රතු පාට
        fields: [
          { name: 'URL', value: monitor.url, inline: true },
          { name: 'Error', value: errorMsg || 'Connection Timeout', inline: true },
          { name: 'Timestamp', value: new Date().toLocaleString() }
        ],
        footer: { text: 'Micro Uptime Monitor' }
      }
    ]
  };

  try {
    await axios.post(webhookUrl, embedData);
    console.log(`🔔 Discord DOWN Alert sent for ${monitor.name}`);
  } catch (err) {
    console.error(`🚨 Failed to send Discord alert: ${err.message}`);
  }
};

// 2. ✅ RECOVERY (UP) Alert එක යවන function එක
const sendDiscordRecoveryAlert = async (monitor, responseTime) => {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return;

  const embedData = {
    embeds: [
      {
        title: `✅ WEBSITE BACK ONLINE: ${monitor.name}`,
        description: `Good news! [${monitor.name}](${monitor.url}) is back up and running smoothly.`,
        color: 3066993, // කොළ පාට
        fields: [
          { name: 'URL', value: monitor.url, inline: true },
          { name: 'Response Time', value: `${responseTime}ms`, inline: true },
          { name: 'Timestamp', value: new Date().toLocaleString() }
        ],
        footer: { text: 'Micro Uptime Monitor' }
      }
    ]
  };

  try {
    await axios.post(webhookUrl, embedData);
    console.log(`🔔 Discord RECOVERY Alert sent for ${monitor.name}`);
  } catch (err) {
    console.error(`🚨 Failed to send Discord recovery alert: ${err.message}`);
  }
};

// 3. 🔄 ප්‍රධාන Ping Service එක
const pingWebsites = async () => {
  console.log('🔄 Checking monitored websites status...');
  try {
    const monitors = await prisma.monitor.findMany();
    if (monitors.length === 0) return;

    for (const monitor of monitors) {
      const previousStatus = monitor.status;
      const startTime = Date.now();
      let currentStatus = 'PENDING';

      try {
        // Timeout සහ SSL Bypass එක මෙතන තියෙනවා
        const response = await axios.get(monitor.url, { 
          timeout: 10000, 
          httpsAgent: new https.Agent({ rejectUnauthorized: false }) 
        });
        
        const responseTime = Date.now() - startTime;
        
        if (response.status >= 200 && response.status < 300) {
          currentStatus = 'UP';
          
          // කලින් DOWN වෙලා තිබ්බා නම් දැන් ලස්සනට මෙයා වැඩ කරනවා 👇
          if (previousStatus === 'DOWN') {
            await sendDiscordRecoveryAlert(monitor, responseTime);
          }
        } else {
          currentStatus = 'DOWN';
        }

        await prisma.monitor.update({
          where: { id: monitor.id },
          data: { status: currentStatus, lastChecked: new Date() }
        });

        console.log(`✅ ${monitor.name} is ${currentStatus}`);

      } catch (error) {
        currentStatus = 'DOWN';
        
        await prisma.monitor.update({
          where: { id: monitor.id },
          data: { status: currentStatus, lastChecked: new Date() }
        });

        console.log(`❌ ${monitor.name} is DOWN. Reason: ${error.message}`);

        if (previousStatus === 'UP' || !previousStatus) {
          await sendDiscordAlert(monitor, error.message);
        }
      }
    }
  } catch (error) {
    console.error(`🚨 Error in ping service: ${error.message}`);
  }
};

module.exports = pingWebsites;