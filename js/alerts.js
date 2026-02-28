(function(){
  // Create and expose showAlert and showConfirm globally
  function createAlertModal(){
    if (document.getElementById('global-alert-modal')) return;
    const div = document.createElement('div');
    div.innerHTML = `
      <div class="modal fade" id="global-alert-modal" tabindex="-1">
        <div class="modal-dialog modal-sm modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-body text-center py-3">
              <div id="global-alert-icon" style="font-size:32px;margin-bottom:8px"></div>
              <div id="global-alert-message" style="font-weight:600"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="modal fade" id="global-confirm-modal" tabindex="-1">
        <div class="modal-dialog modal-sm modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-body">
              <p id="global-confirm-message" style="font-weight:600"></p>
              <div class="d-flex justify-content-end gap-2 mt-3">
                <button class="btn btn-secondary btn-sm" id="global-confirm-cancel">Cancel</button>
                <button class="btn btn-primary btn-sm" id="global-confirm-ok">OK</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(div);
  }

  function setAlertContent(type, message){
    const icon = document.getElementById('global-alert-icon');
    const msg = document.getElementById('global-alert-message');
    if (!icon || !msg) return;
    msg.textContent = message;
    if (type === 'success'){
      icon.innerHTML = '<i class="bi bi-check-circle" style="color:#20c997"></i>';
    } else if (type === 'error' || type === 'danger'){
      icon.innerHTML = '<i class="bi bi-x-circle" style="color:#dc3545"></i>';
    } else {
      icon.innerHTML = '<i class="bi bi-info-circle" style="color:#0d6efd"></i>';
    }
  }

  window.showAlert = function(message, type='success', timeout=2500){
    createAlertModal();
    setAlertContent(type, message);
    const modalEl = document.getElementById('global-alert-modal');
    const bs = new bootstrap.Modal(modalEl);
    bs.show();
    if (timeout > 0) setTimeout(() => { try { bs.hide(); } catch(e){} }, timeout);
    return Promise.resolve();
  };

  window.showConfirm = function(message, title){
    createAlertModal();
    const modalEl = document.getElementById('global-confirm-modal');
    document.getElementById('global-confirm-message').textContent = message;
    return new Promise((resolve) => {
      const bs = new bootstrap.Modal(modalEl);
      const ok = document.getElementById('global-confirm-ok');
      const cancel = document.getElementById('global-confirm-cancel');
      function cleanup(){
        ok.removeEventListener('click', onOk);
        cancel.removeEventListener('click', onCancel);
      }
      function onOk(){ cleanup(); bs.hide(); resolve(true); }
      function onCancel(){ cleanup(); bs.hide(); resolve(false); }
      ok.addEventListener('click', onOk);
      cancel.addEventListener('click', onCancel);
      bs.show();
    });
  };

})();
