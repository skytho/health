const pool = require('../config/database');

const getMedications = async (userId) => {
  const [medications] = await pool.query(
    'SELECT * FROM medications WHERE user_id = ? ORDER BY created_time DESC',
    [userId]
  );
  return medications;
};

const getMedicationById = async (id, userId) => {
  const [medications] = await pool.query(
    'SELECT * FROM medications WHERE id = ? AND user_id = ?',
    [id, userId]
  );
  return medications[0] || null;
};

const createMedication = async (userId, data) => {
  const { name, dosage, frequency, reminderTime, isReminderEnabled = 1, notes } = data;
  const [result] = await pool.query(
    'INSERT INTO medications (user_id, name, dosage, frequency, reminder_time, is_reminder_enabled, notes) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [userId, name, dosage, frequency, reminderTime, isReminderEnabled, notes]
  );
  return result.insertId;
};

const updateMedication = async (id, userId, data) => {
  const updates = [];
  const values = [];

  if (data.name !== undefined) {
    updates.push('name = ?');
    values.push(data.name);
  }
  if (data.dosage !== undefined) {
    updates.push('dosage = ?');
    values.push(data.dosage);
  }
  if (data.frequency !== undefined) {
    updates.push('frequency = ?');
    values.push(data.frequency);
  }
  if (data.reminderTime !== undefined) {
    updates.push('reminder_time = ?');
    values.push(data.reminderTime);
  }
  if (data.isReminderEnabled !== undefined) {
    updates.push('is_reminder_enabled = ?');
    values.push(data.isReminderEnabled);
  }
  if (data.notes !== undefined) {
    updates.push('notes = ?');
    values.push(data.notes);
  }

  if (updates.length === 0) {
    return;
  }

  values.push(id);
  values.push(userId);

  await pool.query(
    `UPDATE medications SET ${updates.join(', ')} WHERE id = ? AND user_id = ?`,
    values
  );
};

const deleteMedication = async (id, userId) => {
  await pool.query('DELETE FROM medications WHERE id = ? AND user_id = ?', [id, userId]);
};

module.exports = {
  getMedications,
  getMedicationById,
  createMedication,
  updateMedication,
  deleteMedication
};
