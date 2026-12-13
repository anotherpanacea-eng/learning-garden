"""Exercise local farms, recovery, persistence denial and IndexedDB conflicts in Chromium."""
import json
import os
from pathlib import Path
import runpy
import time

from playwright.sync_api import expect, sync_playwright

cauldron = runpy.run_path(str(Path(__file__).with_name('world-cauldron-browser.py')))
walking = cauldron['walking']
reach = cauldron['reach']
tap = cauldron['tap']
LEGACY = '{\n  "school": "air", "repaired": {"barn": {"colour": 2}, "shopA": {"colour": 3, "business": "books"}},\n' \
         '  "bag": {"petal": 3, "acorn": 2, "futureSeed": 12}, "job": "shopA",\n' \
         '  "unfamiliar": {"material": "willow", "pattern": [3, 1]}\n}'
LEARNER = 'number-garden-v1:explorer-1'
REGISTRY = 'learning-garden-explorers'
BEFORE_RESET = "{\"version\":1,\"activeId\":\"explorer-1\",\"explorers\":[{\"id\":\"explorer-1\",\"avatar\":\"sky\",\"color\":\"gold\",\"symbol\":\"leaf\",\"createdAt\":\"2025-02-01T12:00:00.000Z\"},{\"id\":\"explorer-2\",\"avatar\":\"fern\",\"color\":\"plum\",\"symbol\":\"moon\",\"createdAt\":\"2025-02-02T12:00:00.000Z\"}]}"
AFTER_RESET = "{\"version\":1,\"activeId\":\"explorer-1\",\"explorers\":[{\"id\":\"explorer-1\",\"avatar\":\"sky\",\"color\":\"gold\",\"symbol\":\"leaf\",\"createdAt\":\"2025-02-03T12:00:00.000Z\"}]}"
WORLD_SAVE = walking['WORLD_SAVE']


def explore(page):
    # A first visit opens straight into the world; the picker appears only with saved farms.
    page.wait_for_function('() => document.body.dataset.visit')
    if page.evaluate('() => document.body.dataset.visit') == 'picking':
        page.get_by_role('button', name='Just explore', exact=True).tap()
    page.wait_for_function("() => document.body.dataset.visit === 'playing'")


def begin(page, origin):
    page.goto(origin + '/world/')
    page.wait_for_function('() => window.__worldWalk?.()')


def pick_farm(page, picture):
    tap(page, f'Open {picture} farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')


def reload_farm(page, picture):
    page.reload()
    page.wait_for_function('() => window.__worldWalk?.()')
    pick_farm(page, picture)


def panel(page):
    tap(page, 'Open grown-up panel')


def create(page, picture, action='Keep this farm'):
    tap(page, action)
    tap(page, f'Choose {picture}')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    expect(page.get_by_role('dialog')).to_have_count(0)


def get_farms(page):
    return page.evaluate('''async () => {
      const {openFarmStore} = await import('./farm-store.mjs');
      return (await openFarmStore(indexedDB)).list();
    }''')


def download(page, label):
    with page.expect_download() as event:
        tap(page, label)
    return Path(event.value.path()).read_bytes()


def context_for(browser, persist):
    context = browser.new_context(service_workers='block', has_touch=True, viewport={'width': 1024, 'height': 768})
    context.add_init_script(f'''let kept = false; Object.defineProperty(navigator, 'storage', {{value: {{
      persisted: async () => kept,
      persist: async () => {{window.persistenceAsked = true; kept = (await (async () => {{{persist}}})()) === true; return kept;}}
    }}}});''')
    return context


def save_repair_and_race(browser, origin):
    context = context_for(browser, 'return false;')
    page = context.new_page()
    page.set_default_timeout(12000)
    began = time.monotonic()
    begin(page, origin)
    explore(page)
    # With no saved farm, the first visit skips the picker.
    expect(page.locator('#farm-picker')).to_be_hidden()
    assert time.monotonic() - began < 5
    panel(page)
    create(page, 'Sunflower')
    page.wait_for_function('() => window.persistenceAsked === true')
    panel(page)
    expect(page.locator('#persistence-note')).to_contain_text('Save a copy')
    page.get_by_label('Hero name').fill('<b>Oak</b>')
    tap(page, 'Save name')
    expect(page.locator('#farm-hero-name')).to_have_text('<b>Oak</b>')
    assert page.locator('#farm-hero-name b').count() == 0
    tap(page, 'Close grown-up panel')

    reach(page, 312, 312, 'Pick a moonpetal')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    reload_farm(page, 'Sunflower')
    expect(page.locator('#bag-petal')).to_have_text('1')
    assert get_farms(page)[0]['progress']['picked'] == ['petal-farm']
    reach(page, 456, 408, 'Pick an acorn')
    reach(page, 552, 312, 'Pick a moonpetal')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    reach(page, 360, 408, 'Open the cauldron')
    tap(page, 'Add a moonpetal')
    reload_farm(page, 'Sunflower')
    expect(page.locator('#bag-petal')).to_have_text('2')
    reach(page, 360, 408, 'Open the cauldron')
    tap(page, 'Add a moonpetal')
    tap(page, 'Add a moonpetal')
    tap(page, 'Add an acorn')
    tap(page, 'Fill halfway')
    tap(page, 'Pour')
    tap(page, 'Stir')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    reload_farm(page, 'Sunflower')
    expect(page.locator('#potion-bag')).to_be_visible()
    reach(page, 264, 408, 'Talk to the neighbour')
    tap(page, 'Offer potion')
    tap(page, 'Colour 1')
    tap(page, 'Finish repair')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    reload_farm(page, 'Sunflower')
    reach(page, 264, 408, 'Talk to the neighbour')
    expect(page.get_by_role('dialog', name='The barn is mended!')).to_be_visible()
    expect(page.locator('#potion-bag')).to_be_hidden()
    tap(page, 'Close request')

    other = context.new_page()
    begin(other, origin)
    pick_farm(other, 'Sunflower')
    # A background tab stops drawing frames, so bring the first tab back before walking it.
    page.bring_to_front()
    reach(page, 648, 408, 'Pick a moonpetal')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    other.bring_to_front()
    reach(other, 744, 312, 'Pick an acorn')
    expect(other.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    expect(other.locator('#bag-acorn')).to_have_text('1')
    expect(other.get_by_role('status').filter(has_text='This visit isn’t saved.')).to_have_count(1)
    help_button = other.get_by_role('button', name='Save help', exact=True)
    expect(help_button).to_have_accessible_description('This visit isn’t saved.')
    help_button.tap()
    expect(other.locator('#new-farm')).to_be_hidden()
    expect(other.locator('#choose-farm')).to_be_visible()
    expect(other.locator('#farm-message')).to_contain_text('Save a copy of this visit')
    unsaved = json.loads(download(other, 'Save a copy'))
    assert unsaved['progress']['bag']['acorn'] == 1
    assert get_farms(page)[0]['progress']['bag']['acorn'] == 0
    tap(other, 'Choose a farm')
    tap(other, 'Back to this visit')
    expect(other.locator('#bag-acorn')).to_have_text('1')
    expect(other.locator('#visit-status')).to_have_text('This visit isn’t saved.')

    page.bring_to_front()
    panel(page)
    tap(page, 'Choose a farm')
    explore(page)
    panel(page)
    create(page, 'Bee')
    # The barn request was opened on the Sunflower farm; the new farm's guide starts over.
    expect(page.locator('#guide-line')).to_contain_text('talk to the neighbour')
    expect(page.locator('#farm-hero-name')).to_have_text('')
    reach(page, 264, 408, 'Talk to the neighbour')
    expect(page.get_by_role('dialog', name='Can you mend my barn?')).to_be_visible()
    tap(page, 'Close request')
    confirmed = next(farm for farm in get_farms(page) if farm['picture'] == '1')
    page.evaluate('''() => {
      const put = IDBObjectStore.prototype.put;
      IDBObjectStore.prototype.put = function(...args) {
        const request = put.apply(this, args);
        request.addEventListener('success', () => this.transaction.abort(), {once: true});
        return request;
      };
    }''')
    reach(page, 312, 312, 'Pick a moonpetal')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    stored = next(farm for farm in get_farms(page) if farm['picture'] == '1')
    assert stored == confirmed
    reload_farm(page, 'Bee')
    expect(page.locator('#bag-petal')).to_have_text('0')
    context.close()
    print('Farm round: atomic pickup, draft refund on reload, potion, repair, two farms, stale tab, and aborted write passed.')


def recover_and_copy(browser, origin):
    context = context_for(browser, 'throw new Error("Permission unavailable");')
    page = context.new_page()
    begin(page, origin)
    page.evaluate('([old,raw,key]) => {localStorage.setItem(old,raw);localStorage.setItem(key,JSON.stringify({synthetic:true}));}', [WORLD_SAVE, LEGACY, LEARNER])
    page.evaluate('([key,raw]) => localStorage.setItem(key,raw)', [REGISTRY, BEFORE_RESET])
    original = page.evaluate('() => Object.entries(localStorage).sort()')
    explore(page)
    panel(page)
    tap(page, 'Recover an earlier town')
    expect(page.locator('#farm-preview')).to_contain_text('2 repaired places')
    tap(page, 'Cancel')
    assert get_farms(page) == []
    create(page, 'Sunflower', 'Recover an earlier town')
    panel(page)
    expect(page.locator('#persistence-note')).to_contain_text('Save a copy')
    assert download(page, 'Download original recovery data') == LEGACY.encode()
    page.get_by_label('Hero name').fill('Synthetic Willow')
    tap(page, 'Save name')
    expect(page.locator('#farm-hero-name')).to_have_text('Synthetic Willow')
    exported = download(page, 'Save a copy')
    assert b'Willow' not in exported and b'futureSeed' not in exported and b'explorer-1' not in exported
    assert json.loads(exported)['progress']['places']['barn']['state'] == 'mended'
    original_id = get_farms(page)[0]['id']

    other = context.new_page()
    begin(other, origin)
    explore(other)
    panel(other)
    for contender in (page, other):
        contender.locator('#farm-file').set_input_files({'name': 'farm.json', 'mimeType': 'application/json', 'buffer': exported})
        tap(contender, 'Choose Bee')
    tap(page, 'Create farm')
    expect(page.get_by_role('dialog')).to_have_count(0)
    tap(other, 'Create farm')
    expect(other.locator('#farm-preview')).to_contain_text('That picture is taken')
    restored = next(farm for farm in get_farms(page) if farm['picture'] == '1')
    assert restored['id'] != original_id and 'heroName' not in restored
    panel(page)
    assert download(page, 'Download original recovery data') == exported
    page.locator('#farm-file').set_input_files({'name': 'old.json', 'mimeType': 'application/json', 'buffer': exported.replace(b'"version": 1', b'"version": 2', 1)})
    expect(page.locator('#farm-preview')).to_contain_text('unsupported version')
    expect(page.locator('#confirm-farm')).to_be_disabled()
    assert len(get_farms(page)) == 2
    assert page.evaluate('() => Object.entries(localStorage).sort()') == original
    page.evaluate('([key,raw,legacy]) => {localStorage.setItem(key,raw);localStorage.setItem(legacy,"{");}', [REGISTRY, AFTER_RESET, WORLD_SAVE])
    tap(page, 'Close grown-up panel')
    reload_farm(page, 'Sunflower')
    expect(page.locator('#farm-hero-name')).to_have_text('Synthetic Willow')
    panel(page)
    tap(page, 'Recover an earlier town')
    expect(page.locator('#farm-preview')).to_contain_text('could not be read')
    expect(page.locator('#confirm-farm')).to_be_disabled()
    assert download(page, 'Download original recovery data') == b'{'
    assert page.evaluate('key => localStorage.getItem(key)', REGISTRY) == AFTER_RESET
    context.close()
    print('Recovery: explicit preview, competing restore, private export, raw bytes, and learner slot independence passed.')


def unavailable(browser, origin):
    page = browser.new_page(service_workers='block', has_touch=True, viewport={'width': 820, 'height': 1180})
    page.add_init_script('Object.defineProperty(window,"indexedDB",{get(){throw Error("Storage unavailable")}})')
    begin(page, origin)
    explore(page)
    panel(page)
    tap(page, 'Keep this farm')
    tap(page, 'Choose Sunflower')
    tap(page, 'Create farm')
    expect(page.locator('#farm-preview')).to_contain_text('could not be saved')
    assert json.loads(download(page, 'Save a copy'))['progress']['places'] == {}
    tap(page, 'Close grown-up panel')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    print('Unavailable IndexedDB: temporary play and local export stayed available.')


def keep_from_path(page):
    reach(page, 312, 312, 'Pick a moonpetal')
    here = walking['position'](page)
    keep = page.locator('button#visit-keep')
    confirm = page.locator('#confirm-farm')
    expect(page.locator('#visit-status')).to_have_text('This visit isn’t saved.')
    keep.focus()
    page.keyboard.down('Enter')
    # The next repeat lands on the first picture after the choices load.
    expect(page.locator('#new-farm-pictures button').first).to_be_focused()
    page.keyboard.down('Enter')
    page.keyboard.up('Enter')
    expect(confirm).to_be_disabled()
    expect(page.locator('#new-farm-pictures [aria-pressed=true]')).to_have_count(0)
    expect(page.locator('#choose-farm')).to_be_hidden()
    expect(page.locator('#save-farm-copy')).to_be_visible()
    page.keyboard.press('Escape')
    expect(keep).to_be_focused()

    keep.tap()
    tap(page, 'Choose Sunflower')
    expect(confirm).to_be_enabled()
    assert get_farms(page) == []
    tap(page, 'Cancel')
    expect(keep).to_be_focused()
    assert walking['position'](page) == here

    keep.tap()
    tap(page, 'Choose Sunflower')
    tap(page, 'Create farm')
    expect(page.locator('#visit-status')).to_have_text('Farm saved.')
    expect(keep).to_be_hidden()
    expect(page.locator('#open-farm-panel')).to_be_focused()
    assert walking['position'](page) == here
    expect(page.locator('#bag-petal')).to_have_text('1')
    assert get_farms(page)[0]['progress']['picked'] == ['petal-farm']


def persistence_granted(browser, origin):
    context = context_for(browser, 'return true;')
    page = context.new_page()
    begin(page, origin)
    explore(page)
    keep_from_path(page)
    page.wait_for_function('() => navigator.storage.persisted()')
    panel(page)
    expect(page.locator('#persistence-note')).to_be_hidden()
    expect(page.locator('#persistence-granted')).to_be_visible()
    expect(page.get_by_role('button', name='Save a copy')).to_be_enabled()
    context.close()
    print('Granted persistent storage: browser backup controls remain available.')


def main():
    chrome = os.environ.get('CHROME_PATH')
    options = {'executable_path': chrome} if chrome else {'channel': 'chromium'}
    with walking['serve_world']() as server, sync_playwright() as pw:
        origin = f'http://127.0.0.1:{server.server_port}'
        try:
            with pw.chromium.launch(args=['--enable-unsafe-swiftshader'], **options) as browser:
                save_repair_and_race(browser, origin)
                recover_and_copy(browser, origin)
                unavailable(browser, origin)
                persistence_granted(browser, origin)
        finally:
            server.shutdown()


if __name__ == '__main__':
    main()
