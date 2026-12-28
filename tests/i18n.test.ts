import { afterAll, afterEach, describe, expect, test } from 'bun:test';
import { GlobalRegistrator } from '@happy-dom/global-registrator';

GlobalRegistrator.register({ url: 'http://localhost/' });
const { language, setLocale, t, installLanguageControl, uiLocale, reloadOverride } = await import('../src/i18n');
const { el, button, setText, setAttr } = await import('../src/types');
afterEach(() => {
  localStorage.removeItem('flatwhite-language');
  reloadOverride();
  document.documentElement.lang = 'en';
  setLocale('en');
  document.body.replaceChildren();
});
afterAll(() => GlobalRegistrator.unregister());

describe('Flatwhite language selection', () => {
  test('Home Assistant locale takes precedence and French regional variants work', () => {
    document.documentElement.lang = 'en';
    setLocale('fr-CH');
    expect(language()).toBe('fr');
    expect(t('Room lights')).toBe('Éclairage de la pièce');
    setLocale('en-GB');
    expect(t('Room lights')).toBe('Room lights');
  });
  test('manual override takes precedence and auto removes it', () => {
    setLocale('fr');
    localStorage.setItem('flatwhite-language', 'en');
    reloadOverride();
    expect(language()).toBe('en');
    expect(uiLocale('fr-CH')).toBe('en');
    expect(uiLocale('en-GB')).toBe('en-GB');
    localStorage.setItem('flatwhite-language', 'fr');
    reloadOverride();
    setLocale('en');
    expect(language()).toBe('fr');
    localStorage.removeItem('flatwhite-language');
    reloadOverride();
    expect(language()).toBe('en');
    installLanguageControl();
    expect(typeof (window as any).flatwhiteSetLanguage).toBe('function');
  });
  test('translates messages with values and preserves names', () => {
    setLocale('fr');
    expect(t('Good morning, Alice.')).toBe('Bonjour, Alice.');
    expect(t('2 lights on')).toBe('2 lumières allumées');
    expect(t('Turn Kitchen on')).toBe('Allumer Kitchen');
    expect(t('Show Kitchen in room')).toBe('Afficher Kitchen dans la pièce');
    expect(t('Layer 3 of 12')).toBe('Couche 3 sur 12');
    expect(t('Coffee ready in 3 min')).toBe('Café prêt dans 3 min');
    expect(t('Charging · 12 kW · full at 18:30')).toBe('En charge · 12 kW · charge complète à 18:30');
    expect(t('Custom room name')).toBe('Custom room name');
  });
  test('leaves names that only look like messages alone', () => {
    setLocale('fr');
    expect(t('Bedside left')).toBe('Bedside left');
    expect(t('12 min left')).toBe('Reste 12 min');
    expect(t('Now Playing lamp')).toBe('Now Playing lamp');
    expect(t('Now 14°')).toBe('Maintenant 14°');
    expect(t('Chargedock')).toBe('Chargedock');
    expect(t('Charged · limit 80%')).toBe('Chargé · limite 80%');
  });
  test('English pages do not track labels that have no translation', () => {
    setLocale('en');
    const name = el('span', '', 'Bedside left');
    setLocale('fr');
    expect(name.textContent).toBe('Bedside left');
    setLocale('en');
  });
  test('updates labels created before the Home Assistant locale arrives', () => {
    setLocale('en');
    const heading = el('h2', '', 'Rooms');
    const control = button('Close', 'mdi:close', () => {});
    const status = el('p');
    setText(status, 'Cleaning');
    setAttr(status, 'aria-label', 'Cleaning');
    setLocale('fr-FR');
    expect(heading.textContent).toBe('Pièces');
    expect(control.title).toBe('Fermer');
    expect(control.getAttribute('aria-label')).toBe('Fermer');
    expect(status.textContent).toBe('Nettoyage');
    expect(status.getAttribute('aria-label')).toBe('Nettoyage');
    setLocale('en');
    expect(heading.textContent).toBe('Rooms');
    expect(control.title).toBe('Close');
  });
  test('renders a dishwasher card in French and switches back to English', async () => {
    const { FlatwhiteDishwasherCard } = await import('../src/dishwasher');
    if (!customElements.get('flatwhite-test-dishwasher')) customElements.define('flatwhite-test-dishwasher', FlatwhiteDishwasherCard);
    setLocale('en');
    const card = document.createElement('flatwhite-test-dishwasher') as InstanceType<typeof FlatwhiteDishwasherCard>;
    card.setConfig({ prefix: 'dishwasher' });
    document.body.append(card);
    const hass = { states: {}, locale: { language: 'fr-CH' }, callService: async () => undefined };
    card.hass = hass;
    expect(card.shadowRoot?.querySelector('h2')?.textContent).toBe('Lave-vaisselle');
    expect(card.shadowRoot?.querySelector('[role="radiogroup"]')?.getAttribute('aria-label')).toBe('Programme');
    card.hass = { ...hass, locale: { language: 'en' } };
    expect(card.shadowRoot?.querySelector('h2')?.textContent).toBe('Dishwasher');
  });
});

describe('Dutch translations', () => {
  test('selects Dutch regional locales and supports a manual override', () => {
    document.documentElement.lang = 'en';
    setLocale('nl-BE');
    expect(language()).toBe('nl');
    expect(t('Room lights')).toBe('Kamerverlichting');
    expect(uiLocale()).toBe('nl-BE');
    localStorage.setItem('flatwhite-language', 'nl');
    reloadOverride();
    setLocale('en-GB');
    expect(language()).toBe('nl');
    expect(uiLocale('en-GB')).toBe('nl');
    expect(uiLocale('nl-NL')).toBe('nl-NL');
    localStorage.removeItem('flatwhite-language');
    reloadOverride();
    expect(language()).toBe('en');
    setLocale('de-DE');
    expect(language()).toBe('en');
    expect(t('Room lights')).toBe('Room lights');
  });
  test('translates Dutch messages with values and preserves names', () => {
    setLocale('nl-NL');
    expect(t('Good morning, Alice.')).toBe('Goedemorgen, Alice.');
    expect(t('2 lights on')).toBe('2 lampen aan');
    expect(t('3 active')).toBe('3 kamers actief');
    expect(t('3 on · 5 lights')).toBe('3 lampen aan · 5 lampen');
    expect(t('Turn Kitchen on')).toBe('Kitchen aanzetten');
    expect(t('Show Kitchen on the overview')).toBe('Kitchen tonen in het overzicht');
    expect(t('Show Kitchen in room')).toBe('Kitchen tonen in de kamer');
    expect(t('About your usual 12.3 kWh')).toBe('Ongeveer je normale verbruik van 12.3 kWh');
    expect(t('10% above the previous 7 days')).toBe('10% meer dan in de 7 dagen ervoor');
    expect(t("The vacuum didn't respond: try again")).toBe('De stofzuiger reageerde niet: probeer opnieuw');
    expect(t('Custom room name')).toBe('Custom room name');
  });
  test('tracks Dutch-only labels created in English and switches between languages', () => {
    setLocale('en');
    const status = el('p');
    setText(status, 'Grid imported');
    setAttr(status, 'aria-label', 'Grid imported');
    const heading = el('h2', '', 'Rooms');
    const name = el('span', '', 'Bedside left');
    setLocale('nl-NL');
    expect(status.textContent).toBe('Netafname');
    expect(status.getAttribute('aria-label')).toBe('Netafname');
    expect(heading.textContent).toBe('Kamers');
    expect(name.textContent).toBe('Bedside left');
    setLocale('fr');
    expect(status.textContent).toBe('Grid imported');
    expect(status.getAttribute('aria-label')).toBe('Grid imported');
    expect(heading.textContent).toBe('Pièces');
    setLocale('en');
    expect(status.textContent).toBe('Grid imported');
    expect(heading.textContent).toBe('Rooms');
  });
  test('translates appliance, climate and energy messages', () => {
    setLocale('nl-NL');
    expect(t('Clear')).toBe('Helder');
    expect(t('Clear selection')).toBe('Selectie wissen');
    expect(t('Coffee ready in 3 min')).toBe('Koffie klaar over 3 min');
    expect(t('45 min left · done at 18:30')).toBe('45 min resterend · klaar om 18:30');
    expect(t('2h 30m left')).toBe('2 u 30 min resterend');
    expect(t('Layer 3 of 12')).toBe('Laag 3 van 12');
    expect(t('Clean 2 rooms')).toBe('2 kamers reinigen');
    expect(t('Suction: Strong. Change to Turbo')).toBe('Zuigkracht: krachtig. Wijzig naar turbo');
    expect(t('Person and pet detected')).toBe('Persoon en huisdier gedetecteerd');
    expect(t('Heating to 22°')).toBe('Verwarmen tot 22°');
    expect(t('Lower AC temperature')).toBe('Temperatuur van AC verlagen');
    expect(t('Charged · limit 80%')).toBe('Volgeladen · limiet 80%');
    expect(t('80%, limit 80%')).toBe('80%, limiet 80%');
    expect(t('Plugged in, not charging · limit 80%')).toBe('Aangesloten, niet aan het laden · limiet 80%');
    expect(t('Last seen 3 min ago')).toBe('Laatst gezien: 3 min geleden');
    expect(t('5 blocked in 24h · 10%')).toBe('5 geblokkeerd in 24 uur · 10%');
    expect(t('Car charging 3.2 kW')).toBe('Auto laadt 3.2 kW');
    expect(t('12:00 · energy totals')).toBe('12:00 · energietotalen');
    expect(t('Home consumption')).toBe('Thuisverbruik');
    expect(t('Self-sufficiency (estimated)')).toBe('Zelfvoorziening (geschat)');
    expect(t('Group lights by room')).toBe('Verlichting per kamer groeperen');
    expect(t('Set the dishwasher entity prefix, e.g. "dishwasher".')).toBe('Stel het entiteitsprefix van de vaatwasser in, bijvoorbeeld "dishwasher".');
    expect(t('Today so far · latest reading')).toBe('Vandaag tot nu toe · laatste meting');
    expect(t('Yesterday · latest from the meter')).toBe('Gisteren · laatste meting van de meter');
    expect(t('AC heating to 22°')).toBe('AC verwarmen tot 22°');
    expect(t('AC idle')).toBe('AC inactief');
  });
  test('translates dynamic appliance patterns consistently', () => {
    setLocale('nl-NL');
    const cases: [string, string][] = [
      ['Backdrop: Stone', 'Achtergrond: Steen'],
      ['Printing 45%', 'Afdrukken · 45%'],
      ['Battery 80%', 'Batterij · 80%'],
      ['Charging · 80%', 'Laden · 80%'],
      ['Leave empty to use “Woonkamer”.', 'Laat leeg om “Woonkamer” te gebruiken.'],
      ['Ready in 3 min', 'Klaar over 3 min'],
      ['Temperature · 90°C', 'Temperatuur · 90°C'],
      ['Steam level 2', 'Stoomniveau 2'],
      ['La Marzocco Linea Micra in cream', 'La Marzocco Linea Micra in crème'],
      ['La Marzocco Linea Mini in light-blue', 'La Marzocco Linea Mini in lichtblauw'],
      ['coffee: Ready in 3 min', 'Koffie: klaar over 3 min'],
      ['water: OK', 'Water: OK'],
      ['Suction: Strong. Change to Standard', 'Zuigkracht: krachtig. Wijzig naar standaard'],
      ['Bambu PLA, 25% left', 'Bambu PLA, nog 25%'],
      ['Finished at 18:30', 'Afgerond om 18:30'],
      ['Locked: waiting for the car', 'Vergrendelen: wachten op de auto'],
      ['Slot 2: empty', 'Slot 2: leeg'],
      ['Slot 2', 'Slot 2'],
      ['Room 2', 'Kamer 2'],
      ['Camera 2', 'Camera 2'],
      ['Car 2', 'Auto 2'],
      ['Kitchen, selected', 'Kitchen, geselecteerd'],
      ['Clean 1 room', '1 kamer reinigen'],
      ['Cabin 21°', 'Interieur 21°'],
      ['Outside 15°', 'Buiten 15°'],
      ['Charge limit 80%', 'Laadlimiet 80%'],
      ['full at 18:30', 'vol om 18:30'],
      ['Not plugged in · limit 80%', 'Niet aangesloten · limiet 80%'],
      ['as of ma 14:30', 'stand van ma 14:30'],
      ['3d ago', '3 d geleden'],
      ['Last update 3h ago', 'Laatste update: 3 u geleden'],
      ['21.5° now', '21.5° nu'],
      ['Solar to battery 3 kW', 'Zon naar batterij: 3 kW'],
      ['Solar to home 2 kW', 'Zon naar huis: 2 kW'],
      ['Solar 4 kW', 'Zon 4 kW'],
      ['80% battery', 'Batterij · 80%'],
      ['50% done', '50% voltooid'],
      ['Person, pet and vehicle detected', 'Persoon, huisdier en voertuig gedetecteerd'],
      ['Cooling to 24°', 'Koelen tot 24°'],
      ['Lower AC heating target', 'Gewenste verwarmingstemperatuur van AC verlagen'],
      ['Raise AC cooling target', 'Gewenste koeltemperatuur van AC verhogen'],
      ['AC mode', 'Modus van AC'],
      ['Limit 80%', 'Limiet 80%'],
      ['No answer from the car yet. Locked may still go through.', 'Nog geen antwoord van de auto. Vergrendelen is misschien toch uitgevoerd.'],
      ['Locked didn\'t go through: the car may be asleep', 'Vergrendelen is niet uitgevoerd: de auto is misschien in slaapstand'],
      ['Salt needs refilling', 'Zout moet worden bijgevuld'],
      ['Couldn’t read the source totals: Home Assistant statistics are unavailable.', 'Kan de brontotalen niet ophalen: Home Assistant-statistieken zijn niet beschikbaar.'],
      ['1 days ago', '1 dag geleden'],
      ['Yesterday so far', 'Gisteren tot nu toe'],
      ['Today · latest reading', 'Vandaag · laatste meting'],
      ["Couldn't save: unknown error", 'Opslaan mislukt: onbekende fout'],
    ];
    for (const [source, expected] of cases) expect(t(source)).toBe(expected);
  });
});
