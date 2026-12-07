(() => {
  const ACCESS_CODE = '1031';
  const ACCESS_KEY = 'playground-access-unlocked-v1';
  const form = document.querySelector('#unlock-form');
  const input = document.querySelector('#unlock-code');
  const error = document.querySelector('#unlock-error');
  const unlockScreen = document.querySelector('#unlock-screen');
  const siteContent = document.querySelector('#site-content');
  let enteredCode = '';

  function showSite() {
    unlockScreen.hidden = true;
    siteContent.hidden = false;
  }

  function renderMask() {
    input.value = '*'.repeat(enteredCode.length);
    const end = input.value.length;
    input.setSelectionRange(end, end);
  }

  function appendDigits(value) {
    const digits = String(value || '').replace(/\D/g, '');
    if (input.selectionStart === 0 && input.selectionEnd === input.value.length) {
      enteredCode = '';
    }
    enteredCode = (enteredCode + digits).slice(0, 4);
    error.hidden = true;
    renderMask();
  }

  function eraseDigit() {
    if (input.selectionStart === 0 && input.selectionEnd === input.value.length) {
      enteredCode = '';
    } else {
      enteredCode = enteredCode.slice(0, -1);
    }
    error.hidden = true;
    renderMask();
  }

  function submitCode(event) {
    event.preventDefault();
    if (enteredCode === ACCESS_CODE) {
      try {
        sessionStorage.setItem(ACCESS_KEY, 'true');
      } catch {
        // Unlock still works for this page view if storage is disabled.
      }
      error.hidden = true;
      showSite();
      return;
    }

    enteredCode = '';
    renderMask();
    error.hidden = false;
    input.focus();
  }

  form.addEventListener('submit', submitCode);

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') return;
    if (event.key === 'Backspace') {
      event.preventDefault();
      eraseDigit();
      return;
    }
    if (event.key === 'Delete') {
      event.preventDefault();
      enteredCode = '';
      renderMask();
      return;
    }
    if (/^\d$/.test(event.key)) {
      event.preventDefault();
      appendDigits(event.key);
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey ||
        ['Tab', 'Shift', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    if (event.key.length === 1) event.preventDefault();
  });

  input.addEventListener('beforeinput', (event) => {
    if (event.inputType === 'insertText' && event.data) {
      event.preventDefault();
      appendDigits(event.data);
    } else if (event.inputType === 'deleteContentBackward') {
      event.preventDefault();
      eraseDigit();
    } else if (event.inputType === 'deleteContentForward') {
      event.preventDefault();
      enteredCode = '';
      renderMask();
    }
  });

  input.addEventListener('paste', (event) => {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text') || '';
    enteredCode = pasted.replace(/\D/g, '').slice(0, 4);
    error.hidden = true;
    renderMask();
  });

  try {
    if (sessionStorage.getItem(ACCESS_KEY) === 'true') showSite();
  } catch {
    // The code screen remains available if storage is disabled.
  }
})();
