# Проектная работа «Веб-ларёк»

Веб-приложение интернет-магазина товаров для веб-разработчиков. Пользователь
просматривает каталог, открывает карточки товаров, управляет корзиной и оформляет
заказ через двухэтапную форму.

## Стек и запуск

- HTML, SCSS, TypeScript, Vite
- Требуется Node.js и npm.

```bash
npm install
npm run dev
```

Для проверки типов и production-сборки:

```bash
npm run build
```

Собранный сайт появляется в `dist/`. Адрес API и CDN задаётся переменной
`VITE_API_ORIGIN` в `.env`:

```env
VITE_API_ORIGIN=https://larek.ffapi.ru
```

При ошибке загрузки каталога приложение сообщает об ошибке в консоли и не
подставляет демонстрационный каталог.

## Структура проекта

- `index.html` — разметка страницы и шаблоны компонентов.
- `src/main.ts` — презентер: создаёт модели и представления, связывает их
  событиями и выполняет API-запросы.
- `src/types/index.ts` — общие интерфейсы и типы.
- `src/components/base/` — `Component`, HTTP-клиент `Api` и `EventEmitter`.
- `src/components/Models/` — модели каталога, корзины и покупателя.
- `src/components/Views/` — компоненты страницы, карточек, форм, корзины,
  модального окна и подтверждения заказа.
- `src/components/LarekApi.ts` — типизированный API каталога и заказов.
- `src/utils/` — конфигурация API/CDN, имена событий приложения и утилиты DOM.
- `src/scss/` и `src/common.blocks/` — стили приложения.

## Архитектура MVP и событийный поток

Модели, представления и презентер взаимодействуют через один экземпляр
`EventEmitter`; View и Model не вызывают методы друг друга напрямую.
Имена событий приложения (`AppEvents`) объявлены отдельно в
`src/utils/constants.ts`; брокер событий остаётся базовым и не зависит от них.

- **Model** хранит состояние, предоставляет методы изменения/чтения и публикует
  событие после изменения состояния.
- **View** обновляет DOM типизированными аксессорами `set`, применяемыми через
  `render(data)`, предоставляет корневой элемент и публикует события о действиях
  пользователя.
- **Presenter** в `src/main.ts` подписывается на события View и Model, вызывает
  методы моделей и API, а затем передаёт актуальное состояние представлениям.
  Именно события моделей служат источником обновления каталога, счётчика,
  корзины и форм. После подписок презентер вызывает `basket.clear()` и
  `buyer.clear()`: эти события заполняют представления начальным пустым состоянием.

### События приложения

| Событие | Источник и данные | Обработка презентером |
| --- | --- | --- |
| `catalog:changed` | Catalog: без данных | Получить товары через `catalog.getItems()` и отрисовать каталог |
| `catalog:selected` | Catalog: без данных | Получить выбор через `catalog.getSelected()` и отобразить превью |
| `basket:changed` | Basket: без данных | Получить состояние через методы Basket и обновить счётчик и корзину |
| `buyer:changed` | Buyer: без данных | Получить данные через `buyer.getData()`, проверить и обновить обе формы |
| `view:open-basket` | Нажатие на корзину: `{}` | Открыть компонент корзины |
| `view:preview-product` | Нажатие на карточку: `{ item: IProduct }` | Передать выбор модели каталога |
| `view:toggle-basket-item` | Нажатие на кнопку в превью: без данных | Получить выбранный товар из Catalog, добавить/удалить его и закрыть превью |
| `view:remove-basket-item` | Удаление в корзине: `{ item: IProduct }` | Удалить товар из модели корзины |
| `view:open-order` | Нажатие на оформление: `{}` | Открыть первую форму |
| `view:buyer-field-changed` | Форма: `Partial<IBuyer>` | Изменить соответствующие поля Buyer |
| `view:open-contacts` | Отправка доступной первой формы: `{}` | Открыть форму контактов |
| `view:submit-order` | Отправка доступной второй формы: `{}` | Отправить заказ через API |
| `view:close-modal` | Кнопка, фон, Escape или подтверждение заказа: `{}` | Закрыть модальное окно |

`EventEmitter` также поддерживает подписку на регулярное выражение и на все
события (`onAll`), снятие отдельной подписки (`off`) и очистку подписок
(`offAll`).

## Типы данных

- `TPayment` — `'card' | 'cash'`.
- `IProduct` — товар с полями `id`, `description`, `image`, `title`, `category`
  и `price: number | null`.
- `IProductResponse` — ответ каталога: `total` и `items`.
- `IBuyer` — покупатель: `payment`, `email`, `phone`, `address`.
- `IOrder` — данные покупателя, `total` и идентификаторы `items`.
- `IOrderResponse` — ответ сервера заказа: `id` и `total`.
- `IApi` — интерфейс HTTP-клиента с типизированными методами `get` и `post`.
- `BuyerValidationErrors` — словарь ошибок валидации полей покупателя.

## Модели

Все модели и представления принимают интерфейс `IEvents`; приложение создаёт
один экземпляр `EventEmitter`, реализующий этот контракт.

### Catalog

- `constructor(events: IEvents): Catalog`; поле `items: IProduct[]` хранит
  товары, `selected: IProduct | null` — выбранный товар.
- `setItems(items: IProduct[]): void` сохраняет копию массива и публикует
  `catalog:changed` без данных.
- `getItems(): IProduct[]` возвращает копию массива;
  `getItem(id: string): IProduct | undefined` ищет товар по идентификатору.
- `setSelected(item: IProduct | null): void` сохраняет выбор и публикует
  `catalog:selected` без данных;
  `getSelected(): IProduct | null` возвращает выбор.

### Basket

- `constructor(events: IEvents): Basket`; поле `items: IProduct[]` хранит
  товары корзины.
- `getItems(): IProduct[]` возвращает копию массива;
  `getCount(): number`, `getTotal(): number` возвращают количество и сумму;
  `contains(id: string): boolean` проверяет наличие товара.
- `addItem(item: IProduct): void` добавляет товар, только если его цена не
  `null` и он ещё не добавлен; `removeItem(item: IProduct): void` удаляет товар
  с совпадающим идентификатором; `clear(): void` очищает корзину.
- После изменения публикуется `basket:changed` без данных; состояние
  презентер получает через методы модели. Повторное добавление
  и удаление отсутствующего товара событие не публикуют; `clear()` публикует
  событие и для пустой корзины.

### Buyer

- `constructor(events: IEvents): Buyer`; поле `data: IBuyer` хранит
  `payment: TPayment | null`, `email: string`, `phone: string` и
  `address: string`.
- `getData(): IBuyer` возвращает копию данных; `clear(): void` сбрасывает все
  поля и публикует `buyer:changed` без данных.
- `setPayment(payment: TPayment | null): void`,
  `setAddress(address: string): void`, `setEmail(email: string): void` и
  `setPhone(phone: string): void` изменяют соответствующее поле. Если значение
  не изменилось, событие не публикуется.
- `validate(): BuyerValidationErrors` проверяет все поля и форматы email и
  телефона независимо от текущего шага оформления. Презентер выделяет из
  результата ошибки текущей формы.
- При изменении публикуется `buyer:changed` без данных; презентер читает
  состояние через `getData()` и получает ошибки через `validate()`.

## Представления

Представления наследуются от `Component<T>`. `T` описывает свойства,
соответствующие аксессорам `set` представления. `render(data)` применяет
переданные свойства через `Object.assign`, поэтому для каждого ключа вызывается
одноимённый сеттер и обновляется DOM; метод возвращает корневой элемент.
Постоянные экземпляры страницы, модального окна, форм, превью, корзины и окна
успеха создаются один раз и переиспользуются.

- `Component<T>` — абстрактный базовый класс. Защищённый конструктор
  `constructor(container: HTMLElement)` сохраняет корневой элемент в
  `container: HTMLElement`. Унаследованный
  `render(data?: Partial<T>): HTMLElement` применяет данные и возвращает корень.
  `setImage(element: HTMLImageElement, src: string, alt?: string): void` —
  защищённый метод для установки изображения.
- `Page extends Component<{ count: number }>`:
  `constructor(container: HTMLElement, events: IEvents)`;
  защищённые поля `counterElement: HTMLElement`,
  `basketButtonElement: HTMLButtonElement`, `events: IEvents`.
  Аксессор `set count(count: number)` обновляет счётчик; нажатие на кнопку
  корзины публикует `view:open-basket` с `{}`.
- `Gallery extends Component<{ cards: HTMLElement[] }>`:
  `constructor(container: HTMLElement)`; аксессор `set cards(cards: HTMLElement[])`
  заменяет содержимое корня переданными карточками.
- `Card<T>` — абстрактный общий родитель карточек с защищённым
  `constructor(container: HTMLElement)`. Защищённые поля
  `titleElement: HTMLElement`, `priceElement: HTMLElement`; аксессоры
  `set title(title: string)` и `set price(price: string)` обновляют общие для
  всех карточек значения.
- `CatalogCard` в `CatalogCard.ts` расширяет
  `Card<{ title: string; price: string; category: string; categoryClass: string; imageSrc: string; imageAlt: string }>`:
  `constructor(container: HTMLElement, onClick: () => void)`;
  защищённые поля `categoryElement: HTMLElement`,
  `imageElement: HTMLImageElement`. Аксессоры
  `set category(category: string)`, `set categoryClass(categoryClass: string)`,
  `set imageSrc(imageSrc: string)` и `set imageAlt(imageAlt: string)` обновляют
  категорию и изображение. Презентер передаёт callback, замкнутый на конкретный
  товар; карточка публикует выбор через этот callback и не хранит товар.
- `PreviewCard` в `PreviewCard.ts` расширяет
  `Card<{ title: string; price: string; category: string; categoryClass: string; imageSrc: string; imageAlt: string; description: string; actionButtonText: string; actionButtonDisabled: boolean }>`:
  `constructor(container: HTMLElement, events: IEvents)`;
  защищённые поля `events: IEvents`, `categoryElement: HTMLElement`,
  `imageElement: HTMLImageElement`, `descriptionElement: HTMLElement`,
  `actionButtonElement: HTMLButtonElement`. Аксессоры
  `set category(category: string)`, `set categoryClass(categoryClass: string)`,
  `set imageSrc(imageSrc: string)`, `set imageAlt(imageAlt: string)`,
  `set description(description: string)`,
  `set actionButtonText(actionButtonText: string)` и
  `set actionButtonDisabled(actionButtonDisabled: boolean)` обновляют DOM.
  Нажатие на кнопку публикует `view:toggle-basket-item` без товара; презентер
  читает выбор из Catalog и вычисляет текст и доступность кнопки.
  `createPreviewCard(events: IEvents): PreviewCard` создаёт карточку из шаблона.
- `BasketCard` в `BasketCard.ts` расширяет
  `Card<{ title: string; price: string; index: number }>`:
  `constructor(container: HTMLElement, onRemove: () => void)`;
  защищённые поля `indexElement: HTMLElement`,
  `removeButtonElement: HTMLButtonElement`; аксессор `set index(index: number)`
  обновляет номер строки. Презентер передаёт callback удаления для конкретного
  товара; карточка товар не хранит.
- `BasketView extends Component<{ items: HTMLElement[]; total: number; orderButtonDisabled: boolean }>`:
  `constructor(container: HTMLElement, events: IEvents)`;
  защищённые поля `events: IEvents`, `listElement: HTMLElement`,
  `totalElement: HTMLElement`, `orderButtonElement: HTMLButtonElement`.
  Аксессоры `set items(items: HTMLElement[])`, `set total(total: number)` и
  `set orderButtonDisabled(orderButtonDisabled: boolean)` обновляют список,
  сумму и доступность оформления.
  Презентер создаёт строки и передаёт готовый массив DOM-элементов. Нажатие на
  оформление публикует `view:open-order` с `{}`.
- Абстрактный `Form<T>` в `Form.ts` расширяет `Component<T>` и принимает
  `constructor(container: HTMLFormElement, events: IEvents, submitEvent: string)`.
  Защищённые поля: `formElement: HTMLFormElement`,
  `submitButtonElement: HTMLButtonElement`,
  `errorContainerElement: HTMLElement`. Аксессоры `set errors(errors: string)` и
  `set isValid(isValid: boolean)` отображают ошибки и включают кнопку только
  при валидных данных; отправка публикует заданное событие только для доступной
  кнопки. Ошибка запроса отображается отдельно и не изменяет результат
  валидации.
- `OrderFormView` в `OrderFormView.ts` расширяет
  `Form<{ payment: TPayment | null; address: string; errors: string; isValid: boolean }>`:
  `constructor(container: HTMLFormElement, events: IEvents)`.
  Защищённые поля `addressInput: HTMLInputElement`,
  `cardButtonElement: HTMLButtonElement`, `cashButtonElement: HTMLButtonElement`.
  Аксессоры `set address(address: string)` и `set payment(payment: TPayment | null)`
  обновляют поля первого шага. Фабрика
  `createOrderForm(events: IEvents): OrderFormView`.
- `ContactsFormView` в `ContactsFormView.ts` расширяет
  `Form<{ email: string; phone: string; errors: string; isValid: boolean }>`:
  `constructor(container: HTMLFormElement, events: IEvents)`.
  Защищённые поля `emailInput: HTMLInputElement`, `phoneInput: HTMLInputElement`;
  аксессоры `set email(email: string)` и `set phone(phone: string)` обновляют
  контакты. Фабрика `createContactsForm(events: IEvents): ContactsFormView`.
  Поля формы публикуют `view:buyer-field-changed` с соответствующим значением.
- `Modal extends Component<{ content: HTMLElement }>`:
  `constructor(container: HTMLElement, events: IEvents)`;
  защищённые поля `events: IEvents`, `closeButtonElement: HTMLButtonElement`,
  `contentContainerElement: HTMLElement`. Аксессор
  `set content(content: HTMLElement)` обновляет содержимое; `open(content: HTMLElement): void`
  устанавливает его через `render({ content })` и открывает окно;
  `close(): void` очищает содержимое и закрывает окно. Слушатель Escape
  подключён только пока окно открыто; закрытие кнопкой, фоном или Escape
  публикует `view:close-modal` с `{}`.
- `Success extends Component<{ total: number }>`:
  `constructor(container: HTMLElement, events: IEvents)`;
  защищённые поля `events: IEvents`, `descriptionElement: HTMLElement`,
  `closeButtonElement: HTMLButtonElement`. Аксессор `set total(total: number)`
  показывает сумму заказа; нажатие на закрытие публикует `view:close-modal` с
  `{}`. Фабрика `createSuccess(events: IEvents): Success`.

## API

- `Api` — базовый HTTP-клиент, структурно реализующий `IApi`.
  - `constructor(baseUrl: string, options: RequestInit = {})`.
  - Поля: `readonly baseUrl: string`; защищённое `options: RequestInit`.
  - `get<T extends object>(uri: string): Promise<T>` отправляет GET-запрос.
  - `post<T extends object>(uri: string, data: object, method: ApiPostMethods = 'POST'): Promise<T>`
    отправляет запрос с JSON-телом. `ApiPostMethods` — `'POST' | 'PUT' | 'DELETE'`.
  - Защищённый `handleResponse<T>(response: Response): Promise<T>` возвращает
    JSON успешного ответа или отклоняет promise с ошибкой ответа.
- `LarekApi` — адаптер API проекта.
  - `constructor(api: IApi)`; защищённое поле `api: IApi`.
  - `getProducts(): Promise<IProductResponse>` загружает `/product/`.
  - `createOrder(order: IOrder): Promise<IOrderResponse>` отправляет заказ
    на `/order/`.
- `IEvents` — интерфейс брокера:
  - `on<T extends object>(event: string | RegExp, callback: (data: T) => void): void`;
  - `emit<T extends object>(event: string, data?: T): void`;
  - `trigger<T extends object>(event: string, context?: Partial<T>): (data: T) => void`.
- `EventEmitter implements IEvents` — брокер событий.
  - `constructor()`; поле `_events: Map<EventName, Set<Subscriber>>`, где
    `EventName = string | RegExp`, `Subscriber = Function`.
  - `on<T extends object>(eventName: EventName, callback: (event: T) => void): void`
    подписывает обработчик; `emit<T extends object>(eventName: string, data?: T): void`
    отправляет событие.
  - `off(eventName: EventName, callback: Function): void` снимает обработчик;
    `offAll(): void` удаляет все подписки.
  - `onAll(callback: (event: { eventName: string; data: unknown }) => void): void`
    подписывает на все события.
  - `trigger<T extends object>(eventName: string, context?: Partial<T>): (event?: object) => void`
    возвращает функцию, которая отправляет событие с объединёнными данными и
    контекстом.
