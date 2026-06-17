const pool = require('../config/database');

const getHealthArchive = async (userId) => {
  const [archives] = await pool.query('SELECT * FROM health_archives WHERE user_id = ?', [userId]);
  return archives[0] || null;
};

const createOrUpdateHealthArchive = async (userId, data) => {
  const existing = await getHealthArchive(userId);
  
  if (existing) {
    await pool.query(
      `UPDATE health_archives SET 
        medical_history = ?, allergy_history = ?, medication = ?, 
        family_history = ?, lifestyle = ?, health_goals = ?
       WHERE user_id = ?`,
      [data.medicalHistory, data.allergyHistory, data.medication, 
       data.familyHistory, data.lifestyle, data.healthGoals, userId]
    );
  } else {
    await pool.query(
      `INSERT INTO health_archives 
        (user_id, medical_history, allergy_history, medication, family_history, lifestyle, health_goals)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, data.medicalHistory, data.allergyHistory, data.medication, 
       data.familyHistory, data.lifestyle, data.healthGoals]
    );
  }
};

const addHealthRecord = async (userId, data) => {
  const bmi = data.height && data.weight ? (data.weight / ((data.height / 100) ** 2)).toFixed(2) : null;
  
  const [result] = await pool.query(
    `INSERT INTO health_records 
      (user_id, height, weight, bmi, blood_pressure_systolic, blood_pressure_diastolic, 
       blood_sugar, heart_rate, oxygen_saturation, temperature, notes, record_time)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, data.height, data.weight, bmi, data.bloodPressureSystolic, 
     data.bloodPressureDiastolic, data.bloodSugar, data.heartRate, 
     data.oxygenSaturation, data.temperature, data.notes, data.recordTime || new Date()]
  );
  
  return result.insertId;
};

const getHealthRecords = async (userId, limit = 30) => {
  const [records] = await pool.query(
    'SELECT * FROM health_records WHERE user_id = ? ORDER BY record_time DESC LIMIT ?',
    [userId, limit]
  );
  return records;
};

const getHealthRecord = async (userId, id) => {
  const [records] = await pool.query(
    'SELECT * FROM health_records WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return records[0] || null;
};

const updateHealthRecord = async (userId, id, data) => {
  const bmi = data.height && data.weight ? (data.weight / ((data.height / 100) ** 2)).toFixed(2) : null;
  
  await pool.query(
    `UPDATE health_records SET 
      height = ?, weight = ?, bmi = ?, blood_pressure_systolic = ?, blood_pressure_diastolic = ?,
      blood_sugar = ?, heart_rate = ?, oxygen_saturation = ?, temperature = ?, notes = ?, record_time = ?
     WHERE id = ? AND user_id = ?`,
    [data.height, data.weight, bmi, data.bloodPressureSystolic, data.bloodPressureDiastolic,
     data.bloodSugar, data.heartRate, data.oxygenSaturation, data.temperature, data.notes,
     data.recordTime || new Date(), id, userId]
  );
};

const deleteHealthRecord = async (userId, id) => {
  await pool.query('DELETE FROM health_records WHERE id = ? AND user_id = ?', [id, userId]);
};

const getChronicDiseases = async (userId) => {
  const [diseases] = await pool.query(
    'SELECT * FROM chronic_diseases WHERE user_id = ? ORDER BY created_time DESC',
    [userId]
  );
  return diseases;
};

const addChronicDisease = async (userId, data) => {
  const [result] = await pool.query(
    'INSERT INTO chronic_diseases (user_id, disease_name, diagnosis_date, notes) VALUES (?, ?, ?, ?)',
    [userId, data.diseaseName, data.diagnosisDate, data.notes]
  );
  return result.insertId;
};

const deleteChronicDisease = async (userId, id) => {
  await pool.query('DELETE FROM chronic_diseases WHERE id = ? AND user_id = ?', [id, userId]);
};

const addCheckupRecord = async (userId, data) => {
  const bmi = data.height && data.weight ? (data.weight / ((data.height / 100) ** 2)).toFixed(2) : null;
  
  const [result] = await pool.query(
    `INSERT INTO checkup_records 
      (user_id, checkup_date, hospital, checkup_type, height, weight, bmi, 
       blood_pressure_systolic, blood_pressure_diastolic, blood_sugar, 
       total_cholesterol, triglycerides, hdl_cholesterol, ldl_cholesterol, 
       heart_rate, vision_left, vision_right, hearing_left, hearing_right, 
       notes, report_image)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, data.checkupDate, data.hospital, data.checkupType, 
     data.height, data.weight, bmi, data.bloodPressureSystolic, 
     data.bloodPressureDiastolic, data.bloodSugar, data.totalCholesterol, 
     data.triglycerides, data.hdlCholesterol, data.ldlCholesterol, 
     data.heartRate, data.visionLeft, data.visionRight, data.hearingLeft, 
     data.hearingRight, data.notes, data.reportImage]
  );
  
  return result.insertId;
};

const getCheckupRecords = async (userId, limit = 30) => {
  const [records] = await pool.query(
    'SELECT * FROM checkup_records WHERE user_id = ? ORDER BY checkup_date DESC LIMIT ?',
    [userId, limit]
  );
  return records;
};

const getCheckupRecord = async (userId, id) => {
  const [records] = await pool.query(
    'SELECT * FROM checkup_records WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return records[0] || null;
};

const updateCheckupRecord = async (userId, id, data) => {
  const bmi = data.height && data.weight ? (data.weight / ((data.height / 100) ** 2)).toFixed(2) : null;
  
  await pool.query(
    `UPDATE checkup_records SET 
      checkup_date = ?, hospital = ?, checkup_type = ?, height = ?, weight = ?, bmi = ?,
      blood_pressure_systolic = ?, blood_pressure_diastolic = ?, blood_sugar = ?,
      total_cholesterol = ?, triglycerides = ?, hdl_cholesterol = ?, ldl_cholesterol = ?,
      heart_rate = ?, vision_left = ?, vision_right = ?, hearing_left = ?, hearing_right = ?,
      notes = ?, report_image = ?
     WHERE id = ? AND user_id = ?`,
    [data.checkupDate, data.hospital, data.checkupType, data.height, data.weight, bmi,
     data.bloodPressureSystolic, data.bloodPressureDiastolic, data.bloodSugar,
     data.totalCholesterol, data.triglycerides, data.hdlCholesterol, data.ldlCholesterol,
     data.heartRate, data.visionLeft, data.visionRight, data.hearingLeft,
     data.hearingRight, data.notes, data.reportImage, id, userId]
  );
};

const deleteCheckupRecord = async (userId, id) => {
  await pool.query('DELETE FROM checkup_records WHERE id = ? AND user_id = ?', [id, userId]);
};

const addHealthGoal = async (userId, data) => {
  const [result] = await pool.query(
    `INSERT INTO health_goals 
      (user_id, goal_type, goal_name, target_value, current_value, unit, 
       start_date, target_date, status, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, data.goalType, data.goalName, data.targetValue, data.currentValue,
     data.unit, data.startDate, data.targetDate, data.status || 0, data.notes]
  );
  
  return result.insertId;
};

const getHealthGoals = async (userId) => {
  const [goals] = await pool.query(
    'SELECT * FROM health_goals WHERE user_id = ? ORDER BY created_time DESC',
    [userId]
  );
  return goals;
};

const getHealthGoal = async (userId, id) => {
  const [goals] = await pool.query(
    'SELECT * FROM health_goals WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return goals[0] || null;
};

const updateHealthGoal = async (userId, id, data) => {
  await pool.query(
    `UPDATE health_goals SET 
      goal_type = ?, goal_name = ?, target_value = ?, current_value = ?, unit = ?,
      start_date = ?, target_date = ?, status = ?, notes = ?
     WHERE id = ? AND user_id = ?`,
    [data.goalType, data.goalName, data.targetValue, data.currentValue,
     data.unit, data.startDate, data.targetDate, data.status || 0, data.notes, id, userId]
  );
};

const deleteHealthGoal = async (userId, id) => {
  await pool.query('DELETE FROM health_goals WHERE id = ? AND user_id = ?', [id, userId]);
};

module.exports = {
  getHealthArchive,
  createOrUpdateHealthArchive,
  addHealthRecord,
  getHealthRecords,
  getHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
  getChronicDiseases,
  addChronicDisease,
  deleteChronicDisease,
  addCheckupRecord,
  getCheckupRecords,
  getCheckupRecord,
  updateCheckupRecord,
  deleteCheckupRecord,
  addHealthGoal,
  getHealthGoals,
  getHealthGoal,
  updateHealthGoal,
  deleteHealthGoal
};
