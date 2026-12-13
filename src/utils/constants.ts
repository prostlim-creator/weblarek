/* Константа для получения полного пути для сервера. Для выполнения запроса 
необходимо к API_URL добавить только ендпоинт. */
export const API_URL = `${import.meta.env.VITE_API_ORIGIN}/api/weblarek`; 

/* Константа для формирования полного пути к изображениям карточек. 
Для получения полной ссылки на картинку необходимо к CDN_URL добавить только название файла изображения,
которое хранится в объекте товара. */
export const CDN_URL = `${import.meta.env.VITE_API_ORIGIN}/content/weblarek`;

/* Константа соответствий категорий товара модификаторам, используемым для отображения фона категории. */
export const categoryMap = {
  'софт-скил': 'card__category_soft',
  'хард-скил': 'card__category_hard',
  'кнопка': 'card__category_button',
  'дополнительное': 'card__category_additional',
  'другое': 'card__category_other',
};

export const settings = {

};

export const AppEvents = {
  catalogChanged: 'catalog:changed',
  catalogSelected: 'catalog:selected',
  basketChanged: 'basket:changed',
  buyerChanged: 'buyer:changed',
  buyerFieldChanged: 'view:buyer-field-changed',
  openBasket: 'view:open-basket',
  previewProduct: 'view:preview-product',
  toggleBasketItem: 'view:toggle-basket-item',
  removeBasketItem: 'view:remove-basket-item',
  openOrder: 'view:open-order',
  openContacts: 'view:open-contacts',
  submitOrder: 'view:submit-order',
  closeModal: 'view:close-modal',
} as const;

