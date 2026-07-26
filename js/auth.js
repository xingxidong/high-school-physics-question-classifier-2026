/**
 * 登录鉴权（前端 sessionStorage，无后端）
 */
(function (g) {
  'use strict';
  var KEY = 'physics_exam_user';
  var DEFAULT_USER = 'admin';
  var DEFAULT_PASS = '123456';

  function getStored() {
    try {
      var raw = sessionStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function setStored(user) {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(user));
    } catch (e) {}
  }

  function login(username, password) {
    var u = (username || '').trim();
    var p = (password || '').trim();
    if (u.toLowerCase() === DEFAULT_USER.toLowerCase() && p === DEFAULT_PASS) {
      setStored({ username: u || DEFAULT_USER, loggedIn: true });
      return true;
    }
    return false;
  }

  function logout() {
    try {
      sessionStorage.removeItem(KEY);
    } catch (e) {}
  }

  function isLoggedIn() {
    var u = getStored();
    return u && u.loggedIn === true;
  }

  function getUsername() {
    var u = getStored();
    return u ? u.username : '';
  }

  g.Auth = {
    login: login,
    logout: logout,
    isLoggedIn: isLoggedIn,
    getUsername: getUsername,
    defaultUser: DEFAULT_USER,
    defaultPass: DEFAULT_PASS
  };
})(typeof window !== 'undefined' ? window : this);
