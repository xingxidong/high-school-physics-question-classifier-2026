/**
 * 试题篮：选题 ID 列表持久化到 localStorage
 */
(function (g) {
  'use strict';
  var KEY = 'physics_exam_basket';

  function getBasketIds() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        return Array.isArray(arr) ? arr : [];
      }
    } catch (e) {}
    return [];
  }

  function setBasketIds(ids) {
    try {
      localStorage.setItem(KEY, JSON.stringify(Array.isArray(ids) ? ids : []));
    } catch (e) {}
  }

  function addToBasket(ids) {
    var set = {};
    getBasketIds().forEach(function (id) { set[id] = true; });
    (ids || []).forEach(function (id) { set[id] = true; });
    setBasketIds(Object.keys(set));
  }

  function removeFromBasket(id) {
    setBasketIds(getBasketIds().filter(function (x) { return x !== id; }));
  }

  function clearBasket() {
    setBasketIds([]);
  }

  g.Basket = {
    getBasketIds: getBasketIds,
    setBasketIds: setBasketIds,
    addToBasket: addToBasket,
    removeFromBasket: removeFromBasket,
    clearBasket: clearBasket
  };
})(typeof window !== 'undefined' ? window : this);
