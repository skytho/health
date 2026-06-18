const axios = require('axios');
const https = require('https');
const pool = require('../config/database');
const logger = require('../utils/logger');
require('dotenv').config();

const aiApiKey = process.env.AI_API_KEY;
const aiBaseUrl = process.env.AI_BASE_URL || 'https://open.bigmodel.cn';
const aiModel = process.env.AI_MODEL || 'glm-4-flash';
const AI_TIMEOUT = parseInt(process.env.AI_TIMEOUT) || 30000; // 30s default

const saveConversation = async (userId, sessionId, role, content) => {
  await pool.query(
    'INSERT INTO ai_conversations (user_id, session_id, role, content) VALUES (?, ?, ?, ?)',
    [userId, sessionId, role, content]
  );
};

const getConversationHistory = async (userId, sessionId, limit = 10) => {
  const [conversations] = await pool.query(
    'SELECT role, content FROM ai_conversations WHERE user_id = ? AND session_id = ? ORDER BY created_time ASC LIMIT ?',
    [userId, sessionId, limit]
  );
  return conversations;
};

const getSystemPrompt = () => {
  return `你是一位专业的健康助手，拥有丰富的医疗健康知识。你的职责是：

1. 提供健康咨询和建议
2. 帮助分析健康数据
3. 提供用药指导和提醒
4. 普及健康知识
5. 识别异常健康状况并建议就医

重要提示：
- 你提供的是健康建议，不能替代专业医生的诊断
- 如果用户的症状严重或紧急，请立即建议就医
- 回答要简洁、易懂、专业
- 使用中文回复，语言要温暖友好`;
};

const chatWithAI = async (userId, sessionId, userMessage) => {
  try {
    await saveConversation(userId, sessionId, 'user', userMessage);

    const history = await getConversationHistory(userId, sessionId, 10);
    
    const messages = [
      { role: 'system', content: getSystemPrompt() },
      ...history.map(h => ({ role: h.role, content: h.content }))
    ];

    let aiResponse;

    if (aiApiKey) {
      try {
        const response = await axios.post(
          `${aiBaseUrl}/api/paas/v4/chat/completions`,
          {
            model: aiModel,
            messages: messages,
            temperature: 0.7
          },
          {
            timeout: AI_TIMEOUT,
            headers: {
              'Authorization': `Bearer ${aiApiKey}`,
              'Content-Type': 'application/json'
            },
            httpsAgent: new https.Agent({
              rejectUnauthorized: false
            })
          }
        );

        aiResponse = response.data.choices[0].message.content;
      } catch (error) {
        if (error.code === 'ECONNABORTED') {
          logger.warn('AI API 调用超时', { timeout: AI_TIMEOUT });
        } else {
          logger.error('AI API 调用失败', { error: error.response?.data || error.message });
        }
        aiResponse = getFallbackResponse(userMessage);
      }
    } else {
      aiResponse = getFallbackResponse(userMessage);
    }

    await saveConversation(userId, sessionId, 'assistant', aiResponse);

    return aiResponse;
  } catch (error) {
    console.error('AI聊天错误:', error);
    throw error;
  }
};

const getFallbackResponse = (userMessage) => {
  const responses = {
    default: '感谢您的咨询！建议您咨询专业医生以获得更准确的诊断和治疗建议。',
    高血压: '高血压患者需要注意：1. 定期监测血压 2. 低盐饮食 3. 适度运动 4. 遵医嘱服药。如有不适请及时就医。',
    高血糖: '高血糖管理要点：1. 控制饮食 2. 规律运动 3. 定期监测血糖 4. 按医嘱用药。请定期复诊。',
    感冒: '感冒建议：1. 多休息 2. 多喝水 3. 清淡饮食 4. 注意保暖。如症状加重或持续，请及时就医。',
    失眠: '改善睡眠建议：1. 保持规律作息 2. 睡前放松 3. 避免刺激性食物 4. 创造良好睡眠环境。如长期失眠请就医。'
  };

  for (const [key, response] of Object.entries(responses)) {
    if (userMessage.includes(key)) {
      return response;
    }
  }

  return responses.default;
};

const getHealthAdvice = async (healthData) => {
  const advice = [];
  
  if (healthData.bloodPressureSystolic > 140 || healthData.bloodPressureDiastolic > 90) {
    advice.push('您的血压偏高，建议定期监测，低盐饮食，必要时就医。');
  }
  
  if (healthData.bloodSugar > 7.0) {
    advice.push('您的血糖偏高，建议控制饮食，适量运动，定期检测血糖。');
  }
  
  if (healthData.bmi > 25) {
    advice.push('您的BMI偏高，建议控制体重，均衡饮食，增加运动。');
  }
  
  if (healthData.bmi < 18.5) {
    advice.push('您的BMI偏低，建议加强营养，适当增加体重。');
  }

  if (advice.length === 0) {
    advice.push('您的健康指标良好，请继续保持健康的生活方式！');
  }

  return advice;
};

module.exports = {
  chatWithAI,
  getConversationHistory,
  getHealthAdvice
};
