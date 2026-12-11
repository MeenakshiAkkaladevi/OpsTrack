const mongoose = require('mongoose');
const Incident = require('./models/Incident');

(async () => {
  const inc = new Incident({
    title: 'Test',
    affectedService: 'API',
    impact: 'High',
    urgency: 'Medium',
    status: 'Open',
  });
  inc.status = 'Resolved';
  await inc.save();
  console.log('Resolved date set after saving as Resolved?', !!inc.resolvedDate);

  inc.status = 'Open';
  await inc.save();
  console.log('Resolved date cleared after saving as Open?', !inc.resolvedDate);

  mongoose.connection.close();
  console.log('Done');
})().catch((e) => {
  console.error('Error:', e.message);
  mongoose.connection.close();
  process.exit(1);
});
