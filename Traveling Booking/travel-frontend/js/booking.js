/* ===== MULTI-STEP BOOKING FORM ===== */
(function() {
  let currentStep = 1;
  const totalSteps = 3;
  let selectedTrip = null;

  const steps = document.querySelectorAll('.booking-step');
  const progressSteps = document.querySelectorAll('.progress-step');
  const connectors = document.querySelectorAll('.progress-connector');

  function updateProgress() {
    progressSteps.forEach((step, i) => {
      const stepNum = i + 1;
      step.classList.remove('active', 'completed');
      if (stepNum < currentStep) step.classList.add('completed');
      else if (stepNum === currentStep) step.classList.add('active');
    });

    connectors.forEach((conn, i) => {
      conn.classList.toggle('done', i + 1 < currentStep);
    });
  }

  function showStep(step) {
    steps.forEach(s => s.classList.remove('active'));
    const target = document.querySelector(`.booking-step[data-step="${step}"]`);
    if (target) target.classList.add('active');
    updateProgress();

    if (step === 3) updateSummary();
  }

  function validateStep(step) {
    if (step === 1) {
      if (!selectedTrip) {
        showToast('Please select a trip package', 'error');
        return false;
      }
      return true;
    }

    if (step === 2) {
      const fields = document.querySelectorAll('.booking-step[data-step="2"] input[required], .booking-step[data-step="2"] select[required]');
      let valid = true;

      fields.forEach(field => {
        const group = field.closest('.form-group');
        group?.classList.remove('has-error');

        if (!field.value.trim()) {
          group?.classList.add('has-error');
          valid = false;
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
          group?.classList.add('has-error');
          valid = false;
        } else if (field.type === 'tel' && !/^\+?[\d\s\-()]{7,}$/.test(field.value)) {
          group?.classList.add('has-error');
          valid = false;
        }
      });

      if (!valid) showToast('Please fill in all required fields correctly', 'error');
      return valid;
    }

    return true;
  }

  // Trip selection
  document.querySelectorAll('.trip-option').forEach(option => {
    option.addEventListener('click', () => {
      document.querySelectorAll('.trip-option').forEach(o => o.classList.remove('selected'));
      option.classList.add('selected');
      selectedTrip = {
        name: option.querySelector('.trip-name')?.textContent,
        price: option.querySelector('.trip-price')?.textContent,
        icon: option.querySelector('.trip-icon')?.textContent
      };
    });
  });

  // Next buttons
  document.querySelectorAll('.btn-next').forEach(btn => {
    btn.addEventListener('click', () => {
      if (validateStep(currentStep)) {
        currentStep = Math.min(currentStep + 1, totalSteps);
        showStep(currentStep);
        document.querySelector('#booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Back buttons
  document.querySelectorAll('.btn-back').forEach(btn => {
    btn.addEventListener('click', () => {
      currentStep = Math.max(currentStep - 1, 1);
      showStep(currentStep);
    });
  });

  // Confirm button
  const confirmBtn = document.querySelector('.btn-confirm');
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      confirmBtn.textContent = '⏳ Processing...';
      confirmBtn.disabled = true;

      setTimeout(() => {
        showToast('Booking confirmed! Check your email for details 🎉', 'success');
        confirmBtn.textContent = '✅ Confirmed!';
        setTimeout(() => {
          currentStep = 1;
          selectedTrip = null;
          showStep(1);
          document.querySelectorAll('.trip-option').forEach(o => o.classList.remove('selected'));
          document.querySelectorAll('.booking-step input, .booking-step select, .booking-step textarea').forEach(f => f.value = '');
          confirmBtn.textContent = 'Confirm Booking';
          confirmBtn.disabled = false;
        }, 3000);
      }, 2000);
    });
  }

  function updateSummary() {
    const nameEl = document.querySelector('#summary-name');
    const tripEl = document.querySelector('#summary-trip');
    const dateEl = document.querySelector('#summary-date');
    const guestsEl = document.querySelector('#summary-guests');
    const totalEl = document.querySelector('#summary-total');

    const firstName = document.querySelector('#first-name')?.value || '';
    const lastName = document.querySelector('#last-name')?.value || '';
    const checkIn = document.querySelector('#check-in')?.value || '';
    const guests = document.querySelector('#guests-count')?.value || '1';

    if (nameEl) nameEl.textContent = `${firstName} ${lastName}`.trim() || 'N/A';
    if (tripEl) tripEl.textContent = selectedTrip ? `${selectedTrip.icon} ${selectedTrip.name}` : 'N/A';
    if (dateEl) dateEl.textContent = checkIn || 'N/A';
    if (guestsEl) guestsEl.textContent = `${guests} Guest${guests > 1 ? 's' : ''}`;

    if (totalEl && selectedTrip) {
      const priceMatch = selectedTrip.price.match(/[\d,]+/);
      const basePrice = priceMatch ? parseInt(priceMatch[0].replace(',', '')) : 0;
      const total = basePrice * parseInt(guests);
      totalEl.textContent = `$${total.toLocaleString()}`;
    }
  }

  // Real-time validation feedback
  document.querySelectorAll('.booking-step input, .booking-step select').forEach(field => {
    field.addEventListener('blur', () => {
      const group = field.closest('.form-group');
      if (field.required && !field.value.trim()) {
        group?.classList.add('has-error');
      } else {
        group?.classList.remove('has-error');
      }
    });

    field.addEventListener('input', () => {
      if (field.value.trim()) {
        field.closest('.form-group')?.classList.remove('has-error');
      }
    });
  });

  // Init
  showStep(1);
})();
