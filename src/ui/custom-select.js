export class CustomSelectManager {
  constructor(documentRef = globalThis.document, windowRef = globalThis.window) {
    this.document = documentRef;
    this.window = windowRef;
    this.selects = new WeakMap();
    this.initialized = false;
  }

  initialize() {
    if (this.initialized) {
      return;
    }

    this.initialized = true;
    this.document.querySelectorAll('select').forEach((select) => this.enhance(select));
    this.document.addEventListener('click', (event) => {
      if (!event.target.closest('.custom-select')) {
        this.closeOthers();
      }
    });
  }

  close(select, restoreFocus = false) {
    const custom = this.selects.get(select);
    if (!custom) {
      return;
    }

    custom.wrapper.classList.remove('is-open', 'is-dropup');
    custom.trigger.setAttribute('aria-expanded', 'false');
    custom.menu.hidden = true;
    custom.menu.style.removeProperty('max-height');
    custom.menu.style.removeProperty('overflow-y');

    if (restoreFocus) {
      custom.trigger.focus();
    }
  }

  closeOthers(currentSelect = null) {
    this.document.querySelectorAll('select').forEach((select) => {
      if (select !== currentSelect) {
        this.close(select);
      }
    });
  }

  sync(select) {
    const custom = this.selects.get(select);
    if (!custom) {
      return;
    }

    const selectedOption = select.options[select.selectedIndex];
    custom.label.textContent = selectedOption?.textContent || '';
    custom.wrapper.dataset.value = select.value;
    custom.trigger.disabled = select.disabled;
    custom.options.forEach((optionButton) => {
      const selected = optionButton.dataset.value === select.value;
      optionButton.classList.toggle('is-selected', selected);
      optionButton.setAttribute('aria-selected', String(selected));
    });
  }

  syncAll() {
    this.document.querySelectorAll('select').forEach((select) => this.sync(select));
  }

  positionMenu(custom) {
    const viewportGap = 8;
    const menuGap = 5;
    custom.menu.style.removeProperty('max-height');
    custom.menu.style.removeProperty('overflow-y');

    const triggerBounds = custom.trigger.getBoundingClientRect();
    const spaceAbove = triggerBounds.top - viewportGap - menuGap;
    const spaceBelow = this.window.innerHeight - triggerBounds.bottom - viewportGap - menuGap;
    const menuHeight = custom.menu.scrollHeight;
    const opensUpward = menuHeight > spaceBelow && spaceAbove > spaceBelow;
    const availableSpace = Math.max(0, opensUpward ? spaceAbove : spaceBelow);

    custom.wrapper.classList.toggle('is-dropup', opensUpward);

    if (menuHeight > availableSpace) {
      custom.menu.style.maxHeight = `${availableSpace}px`;
      custom.menu.style.overflowY = 'auto';
    }
  }

  enhance(select) {
    if (this.selects.has(select)) {
      return;
    }

    const wrapper = this.document.createElement('div');
    wrapper.className = 'custom-select';
    const selectKind = select.dataset.selectKind;
    if (['type', 'state'].includes(selectKind)) {
      wrapper.classList.add('custom-select--themed', `custom-select--${selectKind}`);
    }
    select.before(wrapper);
    wrapper.appendChild(select);
    select.classList.add('custom-select__native');

    const trigger = this.document.createElement('button');
    trigger.className = 'custom-select__trigger';
    trigger.type = 'button';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const label = this.document.createElement('span');
    const chevron = this.document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    chevron.setAttribute('viewBox', '0 0 24 24');
    chevron.setAttribute('aria-hidden', 'true');
    chevron.innerHTML = '<path d="m7 9 5 5 5-5"></path>';
    trigger.append(label, chevron);

    const menu = this.document.createElement('div');
    menu.className = 'custom-select__menu';
    menu.setAttribute('role', 'listbox');
    menu.hidden = true;

    const optionButtons = Array.from(select.options, (option) => {
      const optionButton = this.document.createElement('button');
      optionButton.className = 'custom-select__option';
      optionButton.type = 'button';
      optionButton.dataset.value = option.value;
      optionButton.textContent = option.textContent;
      optionButton.setAttribute('role', 'option');
      menu.appendChild(optionButton);

      optionButton.addEventListener('click', () => {
        select.value = option.value;
        select.dispatchEvent(new this.window.Event('change', { bubbles: true }));
        this.sync(select);
        this.close(select, true);
      });

      optionButton.addEventListener('keydown', (event) => {
        const currentIndex = optionButtons.indexOf(optionButton);
        let nextIndex = null;

        if ('ArrowDown' === event.key) {
          nextIndex = Math.min(currentIndex + 1, optionButtons.length - 1);
        } else if ('ArrowUp' === event.key) {
          nextIndex = Math.max(currentIndex - 1, 0);
        } else if ('Home' === event.key) {
          nextIndex = 0;
        } else if ('End' === event.key) {
          nextIndex = optionButtons.length - 1;
        } else if ('Escape' === event.key) {
          event.preventDefault();
          this.close(select, true);
          return;
        }

        if (null !== nextIndex) {
          event.preventDefault();
          optionButtons[nextIndex].focus();
        }
      });

      return optionButton;
    });

    wrapper.append(trigger, menu);
    this.selects.set(select, {
      wrapper,
      trigger,
      label,
      menu,
      options: optionButtons
    });

    trigger.addEventListener('click', () => {
      const willOpen = menu.hidden;

      if (!willOpen) {
        this.close(select);
        return;
      }

      this.closeOthers(select);
      wrapper.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
      menu.hidden = false;
      this.positionMenu(this.selects.get(select));
      (optionButtons.find((button) => button.classList.contains('is-selected')) || optionButtons[0])?.focus();
    });

    trigger.addEventListener('keydown', (event) => {
      if (!['ArrowDown', 'ArrowUp'].includes(event.key)) {
        return;
      }

      event.preventDefault();
      if (menu.hidden) {
        trigger.click();
      }
    });

    select.addEventListener('change', () => this.sync(select));
    this.sync(select);
  }
}
