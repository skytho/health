class Response {
  static success(message = '成功', data = null) {
    return {
      code: 200,
      success: true,
      message,
      data
    };
  }

  static error(message = '失败', code = 500) {
    return {
      code,
      success: false,
      message,
      data: null
    };
  }
}

module.exports = Response;
