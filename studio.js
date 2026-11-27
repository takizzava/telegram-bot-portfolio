const fit = {
  slug: 'fit-support',
  title: 'FIT Support',
  icon: '✳',
  area: 'Техподдержка и Chat2Desk',
  problem: 'Поиск клиентов и обращений Chat2Desk прямо из Telegram. Когда чат назначается оператору, бот присылает уведомление.',
  flow: 'Нажмите «Найти тикет» или «Найти клиента», чтобы отправить запрос по номеру или названию. Сценарий «Назначенный чат» показывает уведомление, которое получает оператор.',
  welcome: 'На связи FIT Support. Что нужно найти в Chat2Desk?',
  options: ['Найти тикет', 'Найти клиента', 'Назначенный чат'],
  prompts: ['Какой тикет открыть?', 'Введите название клиента.', 'Входящее событие из Chat2Desk. Посмотреть, что получит оператор?'],
  actions: ['Открыть тикет №1042', 'Клиника Север', 'Показать уведомление'],
  results: [
    'Тикет №1042\nКлиника Север · Ошибка при входе\nСтатус: открыт',
    'Клиника Север\n№1042 · Вход в личный кабинет\n№1058 · Настройка уведомлений',
    'Вам назначен новый чат\nКлиника Север · вопрос по личному кабинету.'
  ]
};

const scenarioDetails = [
  ['appointment', '#385d42', 'На пятницу у Алины есть два окна. На какое вас записать?', 'Проверяю актуальность окна перед записью.'],
  ['orders', '#664a30', 'В корзине два товара. Как хотите получить заказ?', 'Корзина готова. Подтвердите способ получения.'],
  ['repair', '#634332', 'Адрес и фото оборудования получены. Что произошло?', 'Описание добавлено. Готов передать заявку в диспетчерскую.'],
  ['moderation', '#345167', 'В группе два новых события. Какое проверяем?', 'Событие загружено. Проверить правила группы?'],
  ['events', '#65485b', 'На сегодня две встречи. Выберите, куда хотите попасть.', 'Выбрали встречу. Проверю количество свободных мест.'],
  ['learning', '#455481', 'Продолжаем урок 2 из 5. Давайте проверим, как вы делитесь документами.', 'Ответ выбран. Проверить его и обновить прогресс?'],
  ['stock', '#355e56', 'Поставка №058. По накладной приехало 12 коробок. Сколько по факту?', 'Количество записано. Подтвердите итог приёмки.'],
  ['approvals', '#54513d', 'На проверке документ «Регламент выдачи» · версия 3. Какое решение?', 'Решение выбрано. Подтвердите, чтобы отправить его автору.'],
  ['club', '#60465b', 'Проверим, можно ли войти в закрытую группу. Выберите статус участника.', 'Профиль выбран. Запросить доступ в группу?']
];
const cases = [fit, ...projects.map((project, index) => {
  const [slug, glow, welcome, prompt] = scenarioDetails[index];
  return {
    ...project, slug, glow, welcome, prompt,
    actions: project.options.map(() => project.action)
  };
})];

const list = document.querySelector('#projects');
const messages = document.querySelector('#messages');
const actions = document.querySelector('#actions');
const reset = document.querySelector('#reset');
let active;

function addMessage(text, fromUser = false, isResult = false) {
  const bubble = document.createElement('p');
  bubble.className = fromUser ? 'bubble user' : 'bubble';
  bubble.classList.toggle('result', isResult);
  bubble.textContent = text;
  const timestamp = document.createElement('time');
  timestamp.textContent = fromUser ? '9:41 ✓✓' : '9:41';
  bubble.append(timestamp);
  messages.append(bubble);
  messages.scrollTop = messages.scrollHeight;
}

function setActions(labels, handle, focus = false) {
  const buttons = labels.map((label, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => handle(index));
    return button;
  });
  actions.replaceChildren(...buttons);
  if (focus) buttons[0]?.focus({ preventScroll: true });
}

function startChat(focus = false) {
  const date = document.createElement('div');
  date.className = 'chat-date';
  date.textContent = 'Сегодня';
  messages.replaceChildren(date);
  addMessage(active.welcome);
  if (active.question) addMessage(active.question);
  setActions(active.options, (index) => {
    addMessage(active.options[index], true);
    addMessage(active.prompts?.[index] ?? active.prompt);
    setActions([active.actions[index], 'Выбрать заново'], (choice) => {
      if (choice === 1) {
        startChat(true);
        return;
      }
      addMessage(active.actions[index], true);
      addMessage(active.results[index], false, true);
      setActions(['Попробовать другой сценарий'], () => startChat(true), true);
    }, true);
  }, focus);
}

const links = cases.map((project) => {
  const link = document.createElement('a');
  link.href = '#' + project.slug;
  const icon = document.createElement('span');
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = project.icon;
  link.append(icon, project.title);
  return link;
});
list.append(...links);

function showProject() {
  const slug = location.hash.slice(1);
  const project = cases.find((item) => item.slug === slug) ?? fit;
  if (project === active) return;
  active = project;
  for (const [index, link] of links.entries()) {
    if (cases[index] === active) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  document.querySelector('#stage').style.setProperty('--glow', active.glow ?? '#325a42');
  document.querySelector('#project-type').textContent = active === fit ? 'Проект с открытым кодом' : 'Демопроект';
  document.querySelector('#area').textContent = active.area;
  document.querySelector('#project-title').textContent = active.title;
  document.querySelector('#chat-title').textContent = active.title;
  document.querySelector('#avatar').textContent = active.icon;
  document.querySelector('#problem').textContent = active.problem;
  document.querySelector('#flow').textContent = active.flow;
  document.querySelector('#source').hidden = active !== fit;
  startChat();
}

reset.addEventListener('click', () => startChat(true));
window.addEventListener('hashchange', showProject);
showProject();
