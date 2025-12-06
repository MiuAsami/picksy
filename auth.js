(function(){
  // Create and append modal once
  function createModal(){
    const overlay = document.createElement('div');
    overlay.className = 'logout-modal-overlay';
    overlay.style.display = 'none';

    const modal = document.createElement('div');
    modal.className = 'logout-modal';

    const msg = document.createElement('p');
    msg.textContent = 'Are you sure you want to log out?';

    const buttons = document.createElement('div');
    buttons.className = 'logout-modal-buttons';

    const btnConfirm = document.createElement('button');
    btnConfirm.className = 'btn btn-confirm';
    btnConfirm.textContent = 'Log out';

    const btnCancel = document.createElement('button');
    btnCancel.className = 'btn btn-cancel';
    btnCancel.textContent = 'Cancel';

    buttons.appendChild(btnCancel);
    buttons.appendChild(btnConfirm);
    modal.appendChild(msg);
    modal.appendChild(buttons);
    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    return { overlay, btnConfirm, btnCancel };
  }

  const modalParts = createModal();

  function showModal(onConfirm){
    modalParts.overlay.style.display = 'flex';
    // focus cancel by default
    modalParts.btnCancel.focus();

    function cleanup(){
      modalParts.overlay.style.display = 'none';
      modalParts.btnConfirm.removeEventListener('click', onC);
      modalParts.btnCancel.removeEventListener('click', onX);
      document.removeEventListener('keydown', onKey);
    }
    function onC(e){
      e.preventDefault();
      cleanup();
      onConfirm && onConfirm();
    }
    function onX(e){
      e.preventDefault();
      cleanup();
    }
    function onKey(e){
      if(e.key === 'Escape') onX(e);
      if(e.key === 'Enter') onC(e);
    }

    modalParts.btnConfirm.addEventListener('click', onC);
    modalParts.btnCancel.addEventListener('click', onX);
    document.addEventListener('keydown', onKey);
  }

  // Attach handlers to logout links
  function initLogoutLinks(){
    const links = document.querySelectorAll('.logout-link');
    links.forEach(link => {
      link.addEventListener('click', function(evt){
        evt.preventDefault();
        showModal(function(){
          try{ localStorage.removeItem('picksy_current_user'); }catch(e){}
          window.location.href = 'PicksyLogin.html';
        });
      });
    });
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', initLogoutLinks);
  } else initLogoutLinks();
})();
