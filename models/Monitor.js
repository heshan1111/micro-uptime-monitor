const mongoose = require('mongoose');

const MonitorSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Please add a website name'] 
  },
  url: { 
    type: String, 
    required: [true, 'Please add a URL'],
    match: [/https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/, 'Please use a valid HTTP/HTTPS URL']
  },
  status: { 
    type: String, 
    enum: ['UP', 'DOWN', 'PENDING'], 
    default: 'PENDING' 
  },
  lastChecked: { 
    type: Date 
  }
}, { timestamps: true });

module.exports = mongoose.model('Monitor', MonitorSchema);