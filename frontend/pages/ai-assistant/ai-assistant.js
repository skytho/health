const app = getApp();
const pageBase = require('../../utils/pageBase');

const allQuickQuestions = [
  '高血压有哪些症状？',
  '如何预防糖尿病？',
  '老年人每天需要多少睡眠？',
  '如何科学补钙？',
  '春季养生应该注意什么？',
  '如何保护膝关节？',
  '什么是健康的饮食习惯？',
  '如何缓解便秘？',
  '经常头晕怎么办？',
  '如何提高免疫力？'
];

Page({
  data: {
    messages: [],
    inputText: '',
    loading: false,
    sessionId: null,
    scrollToView: '',
    quickQuestions: [],
    fontSizeClass: ''
  },

  onLoad() {
    this.checkLogin();
    this.applyFontSize();
    this.generateQuickQuestions();
  },

  onShow() {
    this.applyFontSize();
  },

  applyFontSize() {
    pageBase.applyFontSize(this);
  },

  checkLogin() {
    if (!pageBase.requireLogin(this)) return;
    this.setData({ sessionId: Date.now().toString() });
  },

  generateQuickQuestions() {
    const shuffled = [...allQuickQuestions].sort(() => Math.random() - 0.5);
    this.setData({ quickQuestions: shuffled.slice(0, 5) });
  },

  refreshQuestions() {
    this.generateQuickQuestions();
  },

  askQuickQuestion(e) {
    const question = e.currentTarget.dataset.question;
    this.setData({ inputText: question });
    this.sendMessageWithText(question);
  },

  onInput(e) {
    this.setData({ inputText: e.detail.value });
  },

  sendMessage() {
    const text = this.data.inputText.trim();
    if (!text || this.data.loading) return;
    this.sendMessageWithText(text);
  },

  async sendMessageWithText(text) {
    const userMessage = {
      role: 'user',
      content: text
    };

    const newMessages = [...this.data.messages, userMessage];
    this.setData({
      messages: newMessages,
      inputText: '',
      loading: true
    });

    this.scrollToBottom(newMessages.length);

    try {
      const res = await app.request({
        url: '/ai/chat',
        method: 'POST',
        data: {
          message: text,
          sessionId: this.data.sessionId
        }
      });

      const aiMessage = {
        role: 'assistant',
        content: res.data.reply
      };

      const finalMessages = [...newMessages, aiMessage];
      this.setData({
        messages: finalMessages,
        loading: false
      });

      this.scrollToBottom(finalMessages.length);
    } catch (error) {
      console.error('发送消息失败:', error);
      
      const fallbackReply = this.getFallbackReply(text);
      const aiMessage = {
        role: 'assistant',
        content: fallbackReply
      };

      const finalMessages = [...newMessages, aiMessage];
      this.setData({
        messages: finalMessages,
        loading: false
      });

      this.scrollToBottom(finalMessages.length);
    }
  },

  getFallbackReply(question) {
    const replies = [
      '这是一个很好的健康问题！建议您咨询专业医生以获得更准确的建议。',
      '关于您的问题，我建议保持良好的生活习惯，定期体检，有任何不适及时就医。',
      '健康问题很重要！如果您有具体的症状，最好去医院检查一下。',
      '谢谢您的提问！保持规律作息、均衡饮食和适量运动对健康很重要。'
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  },

  scrollToBottom(index) {
    setTimeout(() => {
      this.setData({
        scrollToView: `msg-${index}`
      });
    }, 100);
  },

  showAddMenu() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    });
  },

  startVoice() {
    wx.showToast({
      title: '语音功能开发中',
      icon: 'none'
    });
  }
});
