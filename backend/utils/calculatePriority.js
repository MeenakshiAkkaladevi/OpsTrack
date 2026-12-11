const calculatePriority = (impact, urgency) => {
  const matrix = {
    Low: {
      Low: 'Low',
      Medium: 'Medium',
      High: 'High'
    },
    Medium: {
      Low: 'Medium',
      Medium: 'Medium',
      High: 'High'
    },
    High: {
      Low: 'High',
      Medium: 'High',
      High: 'Critical'
    }
  };

  return matrix[impact][urgency];
};

module.exports = calculatePriority;