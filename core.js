  // DYNAMIC GOOGLE APPS SCRIPT URL RESOLUTION
  window.getScriptUrl = function() {
    let url = localStorage.getItem('floca_script_url');
    if (!url) {
      url = prompt("Please enter your Google Apps Script Web App URL:\n(It will be saved locally in browser storage)");
      if (url) {
        url = url.trim();
        localStorage.setItem('floca_script_url', url);
      }
    }
    return url;
  };

  window.promptForScriptUrl = function() {
    const currentUrl = localStorage.getItem('floca_script_url') || '';
    const newUrl = prompt("Enter new Google Apps Script Web App Deployment URL:", currentUrl);
    if (newUrl !== null) {
      localStorage.setItem('floca_script_url', newUrl.trim());
      alert("Google Apps Script URL updated successfully!");
    }
  };

  let ALLERGY_GROUPS = {
    "penicillin": ["penicillin", "amoxicillin", "ampicillin", "ampiclox", "cloxacillin", "co-amoxiclav", "augmentin", "sultamicillin"],
    "nsaid": ["aspirin", "ibuprofen", "naproxen", "diclofenac", "mefenamic", "celecoxib", "etoricoxib"]
  };

  let INTERACTION_RULES = [
    { drugA: "warfarin", drugB: "aspirin", severity: "SEVERE: Major Bleeding Risk" }
  ];

  let GLOBAL_LAB_CATALOG = [
    { category: "Hematology", testName: "Full Blood Count (FBC)", price: 0, clinic: 0 },
    { category: "Hematology", testName: "Erythrocyte Sedimentation Rate (ESR)", price: 0, clinic: 0 },
    { category: "Biochemistry", testName: "Serum Creatinine", price: 0, clinic: 0 },
    { category: "Biochemistry", testName: "Serum Electrolytes (Na+, K+, Cl-)", price: 0, clinic: 0 },
    { category: "Biochemistry", testName: "Serum Potassium", price: 0, clinic: 0 },
    { category: "Liver", testName: "ALT (SGPT)", price: 0, clinic: 0 },
    { category: "Liver", testName: "AST (SGOT)", price: 0, clinic: 0 },
    { category: "Liver", testName: "ALP (Alkaline Phosphatase)", price: 0, clinic: 0 },
    { category: "Liver", testName: "Total Bilirubin", price: 0, clinic: 0 },
    { category: "Lipids", testName: "Lipid Profile", price: 0, clinic: 0 },
    { category: "Lipids", testName: "Total Cholesterol", price: 0, clinic: 0 },
    { category: "Biochemistry", testName: "Serum Uric Acid", price: 0, clinic: 0 },
    { category: "Diabetes", testName: "HbA1c (Glycated Hemoglobin)", price: 0, clinic: 0 },
    { category: "Inflammation", testName: "CRP (Quantitative)", price: 0, clinic: 0 },
    { category: "Serology", testName: "Widal Test", price: 0, clinic: 0 },
    { category: "Urine", testName: "Urine Routine & Examination (RE/FE)", price: 0, clinic: 0 }
  ];

  let GLOBAL_IMG_CATALOG = [
    { modality: "X-Ray", scanName: "CXR (Chest X-Ray) PA View" },
    { modality: "X-Ray", scanName: "Abdomen X-Ray (Erect & Supine)" },
    { modality: "X-Ray", scanName: "KUB X-Ray" },
    { modality: "X-Ray", scanName: "C-Spine AP/Lateral" },
    { modality: "X-Ray", scanName: "LS-Spine AP/Lateral" },
    { modality: "Ultrasound", scanName: "Ultrasound Whole Abdomen" },
    { modality: "Ultrasound", scanName: "Ultrasound Upper Abdomen" },
    { modality: "Ultrasound", scanName: "Ultrasound KUB / Pelvis" },
    { modality: "Ultrasound", scanName: "Ultrasound Thyroid / Neck" },
    { modality: "Cardiology", scanName: "ECG (12-Lead)" },
    { modality: "Cardiology", scanName: "Echocardiogram" }
  ];

  let GLOBAL_RAPID_CATALOG = [
    { testKey: "poc_bg", testName: "Blood Group & Rh Type", options: "A Positive (A+), B Positive (B+), O Positive (O+), AB Positive (AB+), A Negative (A-), B Negative (B-), O Negative (O-), AB Negative (AB-)" },
    { testKey: "poc_hbsag", testName: "HBsAg (Hepatitis B)", options: "Non-Reactive, REACTIVE" },
    { testKey: "poc_hcv", testName: "Anti-HCV (Hepatitis C)", options: "Non-Reactive, REACTIVE" },
    { testKey: "poc_hiv", testName: "HIV 1/2 Ab/Ag", options: "Non-Reactive, REACTIVE" },
    { testKey: "poc_ns1", testName: "Dengue NS1 Antigen", options: "Negative, POSITIVE" },
    { testKey: "poc_igm", testName: "Dengue IgM Antibody", options: "Negative, POSITIVE" },
    { testKey: "poc_igg", testName: "Dengue IgG Antibody", options: "Negative, POSITIVE" }
  ];

  // SYSTEM FEE SETTINGS & DEFAULT PROCEDURE CATALOG
  let FEE_SETTINGS = {
    serviceCharge: 2000,
    homeVisitCharge: 25000,
    doctorFee: 10000,
    homeVisitDoctorFee: 15000,
    labServiceFee: 0,
    labServiceClinic: 0,
    showOnPrescription: false
  };

  let GLOBAL_FEE_CATALOG = [
    { category: "Procedure", name: "Wound Dressing (Small)", price: 5000, clinic: 2000 },
    { category: "Procedure", name: "Wound Dressing (Large)", price: 12000, clinic: 6000 },
    { category: "Consumable", name: "EUSOL / H2O2 / Betadine Pack", price: 4000, clinic: 4000 },
    { category: "Consumable", name: "Extra Gauze Pack", price: 2000, clinic: 2000 },
    { category: "Procedure", name: "IV Cannulation", price: 10000, clinic: 5000 },
    { category: "Procedure", name: "ECG", price: 15000, clinic: 10000 },
    { category: "Service", name: "Nebulization", price: 5000, clinic: 3000 }
  ];

  // Current visit state
  let currentApptFees = [];       // Selected procedures / consumables / custom: [{ name, price, clinic, qty }]
  let currentDoctorFoc = false;
  let currentIsHomeVisit = false;
  let currentServiceCharge = FEE_SETTINGS.serviceCharge;
  let currentHomeVisitCharge = FEE_SETTINGS.homeVisitCharge;
  let currentDoctorFee = FEE_SETTINGS.doctorFee;
  let currentHomeVisitDoctorFee = FEE_SETTINGS.homeVisitDoctorFee;
  let currentLabServiceFee = FEE_SETTINGS.labServiceFee;
  let currentLabServiceClinic = FEE_SETTINGS.labServiceClinic;

  function getClinicalTargetId(category) {
    if (category === 'Procedure') return 'aTreatments';
    if (category === 'Special Examination') return 'aExam';
    if (category === 'Special Investigation') return 'aInv';
    return null; // 'Service' or anything else is receipt-only
  }

  function appendClinicalEntry(category, itemName) {
    const targetId = getClinicalTargetId(category);
    if (!targetId || !itemName) return;
    const el = document.getElementById(targetId);
    if (!el) return;

    const currentVal = el.value.trim();
    if ((targetId === 'aInv' || targetId === 'aExam') && currentVal.toUpperCase() === 'NR') {
      el.value = itemName;
    } else if (!currentVal) {
      el.value = itemName;
    } else {
      const parts = currentVal.split(',').map(s => s.trim()).filter(Boolean);
      const alreadyExists = parts.some(p => p === itemName);
      if (!alreadyExists) {
        parts.push(itemName);
        el.value = parts.join(', ');
      }
    }
    if (targetId === 'aTreatments' && typeof runSafetyChecks === 'function') runSafetyChecks();
  }

  function removeClinicalEntryIfUnedited(category, itemName) {
    const targetId = getClinicalTargetId(category);
    if (!targetId || !itemName) return;
    const el = document.getElementById(targetId);
    if (!el) return;

    const currentVal = el.value.trim();
    if (!currentVal) return;

    const parts = currentVal.split(',').map(s => s.trim()).filter(Boolean);
    const filtered = parts.filter(p => p !== itemName); // Exact match only: edited text is preserved!
    if (filtered.length !== parts.length) {
      el.value = filtered.join(', ');
      if ((targetId === 'aInv' || targetId === 'aExam') && !el.value.trim()) el.value = 'NR';
      if (targetId === 'aTreatments' && typeof runSafetyChecks === 'function') runSafetyChecks();
    }
  }
  let GLOBAL_INJECTION_CATALOG = [
    { name: "IV Furosemide 20 mg", price: 5000, clinic: 1500 },
    { name: "IV Furosemide 40 mg", price: 7000, clinic: 2000 },
    { name: "IM Diclofenac 50 mg", price: 4000, clinic: 1500 }
  ];

  let currentApptLabs = [];       // Selected lab tests for visit: [{ testName, category, price, clinic, qty }]
  let editingFeeIndex = -1;
  let editingInjIndex = -1;
  let editingLabIndex = -1;

  function formatKs(num) {
    return (Number(num) || 0).toLocaleString('en-US');
  }

  function getVisitFeeTotals() {
    const baseLabel = currentIsHomeVisit ? 'Home Visit Charge' : 'Service Charge';
    const svc = currentIsHomeVisit ? (Number(currentHomeVisitCharge) || 0) : (Number(currentServiceCharge) || 0);
    const docBase = currentIsHomeVisit
      ? (Number(currentHomeVisitDoctorFee) || 0)
      : (Number(currentDoctorFee) || 0);
    const docCharged = currentDoctorFoc ? 0 : docBase;
    const procTotal = currentApptFees.reduce((sum, f) => sum + (Number(f.price) || 0) * (Number(f.qty) || 1), 0);
    const procClinicTotal = currentApptFees.reduce((sum, f) => sum + (Number(f.clinic) || 0) * (Number(f.qty) || 1), 0);
    const labItemsTotal = currentApptLabs.reduce((sum, l) => sum + (Number(l.price) || 0) * (Number(l.qty) || 1), 0);
    const labClinicTotal = currentApptLabs.reduce((sum, l) => sum + (Number(l.clinic) || 0) * (Number(l.qty) || 1), 0);
    const labServiceCharged = currentApptLabs.length > 0 ? (Number(currentLabServiceFee) || 0) : 0;
    const labServiceClinicCharged = currentApptLabs.length > 0 ? Math.min(labServiceCharged, Number(currentLabServiceClinic) || 0) : 0;
    const labServiceDoctorCharged = Math.max(0, labServiceCharged - labServiceClinicCharged);
    const labTotal = labItemsTotal + labServiceCharged;
    const grandTotal = svc + docCharged + procTotal + labTotal;
    const clinicTotal = svc + procClinicTotal + labClinicTotal + labServiceClinicCharged;
    const doctorTotal = docCharged + (procTotal - procClinicTotal) + (labItemsTotal - labClinicTotal) + labServiceDoctorCharged;
    return { baseLabel, svc, docBase, docCharged, procTotal, labItemsTotal, labServiceCharged, labServiceClinicCharged, labServiceDoctorCharged, labTotal, grandTotal, clinicTotal, doctorTotal };
  }

  function renderFeeCalculatorUI() {
    const chipsBox = document.getElementById('feeCatalogChips');
    const listBox = document.getElementById('selectedFeeList');
    const btnTotalEl = document.getElementById('receiptBtnTotal');
    const focCheckbox = document.getElementById('aDoctorFoc');
    const focLabel = document.getElementById('doctorFocLabel');
    const hvCheckbox = document.getElementById('aHomeVisit');
    const hvLabel = document.getElementById('homeVisitToggleLabel');
    if (hvCheckbox) hvCheckbox.checked = !!currentIsHomeVisit;
    if (hvLabel) {
      if (currentIsHomeVisit) hvLabel.classList.add('active');
      else hvLabel.classList.remove('active');
    }
    if (!chipsBox || !listBox) return;

    if (focCheckbox) focCheckbox.checked = !!currentDoctorFoc;
    if (focLabel) {
      if (currentDoctorFoc) focLabel.classList.add('foc-active');
      else focLabel.classList.remove('foc-active');
    }

    const procQuery = (document.getElementById('procedureSearchInput')?.value || '').toLowerCase().trim();
    const MAX_FAVORITE_CHIPS = 5;
    let visibleIndices = [];
    if (procQuery) {
      GLOBAL_FEE_CATALOG.forEach((item, idx) => {
        if (String(item.name || '').toLowerCase().includes(procQuery) || String(item.category || '').toLowerCase().includes(procQuery)) {
          visibleIndices.push(idx);
        }
      });
    } else {
      visibleIndices = GLOBAL_FEE_CATALOG.slice(0, MAX_FAVORITE_CHIPS).map((_, idx) => idx);
    }

    const procChips = visibleIndices.map(idx => {
      const item = GLOBAL_FEE_CATALOG[idx];
      const isSelected = currentApptFees.some(f => f.name === item.name && Number(f.price) === Number(item.price));
      return `
        <button type="button" class="fee-chip-btn ${isSelected ? 'selected' : ''}" onclick="toggleFeeCatalogItem(${idx})">
          ${item.name}
        </button>
      `;
    }).join('');

    const hasInjSelected = GLOBAL_INJECTION_CATALOG.some(inj => currentApptFees.some(f => f.name === inj.name));
    const injBtn = `
      <button type="button" class="fee-chip-btn ${hasInjSelected ? 'selected' : ''}" style="${hasInjSelected ? '' : 'border-color:#0284c7; color:#0284c7;'}" onclick="openInjectionSelectModal()">
        💉 Injection...
      </button>
    `;
    const moreCount = GLOBAL_FEE_CATALOG.length;
    const moreBtn = (!procQuery && moreCount > MAX_FAVORITE_CHIPS) ? `
      <button type="button" class="fee-chip-btn" style="border-color:#475569; color:#334155; background:#f1f5f9;" onclick="openProcedureSelectModal()">
        ➕ More (${moreCount - MAX_FAVORITE_CHIPS})...
      </button>
    ` : `
      <button type="button" class="fee-chip-btn" style="border-color:#475569; color:#334155; background:#f1f5f9;" onclick="openProcedureSelectModal()">
        📋 All (${moreCount})
      </button>
    `;
    // Injection button placed top-leftmost, then top favorites, then More modal button
    chipsBox.innerHTML = injBtn + (procChips || (procQuery ? '<span style="font-size:11.5px; color:#888; padding:6px 4px;">No matching procedures.</span>' : '')) + moreBtn;

    // Service Charge is intentionally hidden here. Only show selected procedures/items.
    if (currentApptFees.length === 0) {
      listBox.innerHTML = '<div style="font-size: 11.5px; color: #64748b; padding: 2px 0;">Tap a procedure button above if performed.</div>';
    } else {
      listBox.innerHTML = currentApptFees.map((f, idx) => `
        <div class="fee-row">
          <span style="flex: 1;"><b>${f.name}</b></span>
          <div style="display: flex; align-items: center; gap: 4px;">
            <button type="button" class="fee-qty-btn" onclick="changeFeeQty(${idx}, -1)">−</button>
            <span style="min-width: 18px; text-align: center; font-weight: bold;">${f.qty}</span>
            <button type="button" class="fee-qty-btn" onclick="changeFeeQty(${idx}, 1)">+</button>
          </div>
          <span style="min-width: 78px; text-align: right; color: #475569;">${formatKs(f.price * f.qty)} Ks</span>
          <button type="button" style="background: none; border: none; color: #c00; cursor: pointer; font-weight: bold; font-size: 15px;" onclick="removeApptFeeItem(${idx})">&times;</button>
        </div>
      `).join('');
    }

    const totals = getVisitFeeTotals();
    if (btnTotalEl) btnTotalEl.innerText = formatKs(totals.grandTotal);
  }

  function toggleHomeVisit() {
    const hvCheckbox = document.getElementById('aHomeVisit');
    currentIsHomeVisit = !!(hvCheckbox && hvCheckbox.checked);
    markApptUnsaved();
    renderFeeCalculatorUI();
  }

  function toggleDoctorFoc() {
    const focCheckbox = document.getElementById('aDoctorFoc');
    currentDoctorFoc = !!(focCheckbox && focCheckbox.checked);
    markApptUnsaved();
    renderFeeCalculatorUI();
  }

  function toggleFeeCatalogItem(idx) {
    const item = GLOBAL_FEE_CATALOG[idx];
    if (!item) return;
    const cat = item.category || 'Service';
    const existingIdx = currentApptFees.findIndex(f => f.name === item.name && Number(f.price) === Number(item.price));
    if (existingIdx >= 0) {
      const removed = currentApptFees.splice(existingIdx, 1)[0];
      removeClinicalEntryIfUnedited(removed.category || cat, removed.name);
    } else {
      currentApptFees.push({
        category: cat,
        name: item.name,
        price: Number(item.price) || 0,
        clinic: Number(item.clinic) || 0,
        qty: 1
      });
      appendClinicalEntry(cat, item.name);
    }
    markApptUnsaved();
    renderFeeCalculatorUI();
  }

  function changeFeeQty(idx, delta) {
    if (!currentApptFees[idx]) return;
    currentApptFees[idx].qty = (Number(currentApptFees[idx].qty) || 1) + delta;
    if (currentApptFees[idx].qty <= 0) {
      const removed = currentApptFees.splice(idx, 1)[0];
      removeClinicalEntryIfUnedited(removed.category, removed.name);
    }
    markApptUnsaved();
    renderFeeCalculatorUI();
  }

  function removeApptFeeItem(idx) {
    const removed = currentApptFees.splice(idx, 1)[0];
    if (removed) removeClinicalEntryIfUnedited(removed.category, removed.name);
    markApptUnsaved();
    renderFeeCalculatorUI();
    const extraModal = document.getElementById('receiptExtraModal');
    if (extraModal && extraModal.style.display === 'flex') renderReceiptExtraPreview();
  }

  function toggleCustomFeeRow() {
    const row = document.getElementById('customFeeRow');
    if (!row) return;
    row.style.display = row.style.display === 'flex' ? 'none' : 'flex';
  }

  function addCustomFeeItem() {
    const nameEl = document.getElementById('customFeeName');
    const priceEl = document.getElementById('customFeePrice');
    const clinicEl = document.getElementById('customFeeClinic');
    const name = nameEl.value.trim();
    const price = parseFloat(priceEl.value);
    const clinic = clinicEl.value.trim() === '' ? 0 : parseFloat(clinicEl.value);
    if (!name || isNaN(price) || price < 0) return alert("Enter a valid procedure/item name and price.");
    if (isNaN(clinic) || clinic < 0 || clinic > price) return alert("Clinic share must be between 0 and total price.");

    currentApptFees.push({ name: name, price: price, clinic: clinic, qty: 1 });
    nameEl.value = '';
    priceEl.value = '';
    clinicEl.value = '';
    markApptUnsaved();
    renderFeeCalculatorUI();
  }

  function focusBaseFeeInput(inputId) {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.focus();
    el.select();
  }

  function saveFeeSystemSettings(showConfirm = false) {
    const svcEl = document.getElementById('cfgServiceCharge');
    const hvEl = document.getElementById('cfgHomeVisitCharge');
    const docEl = document.getElementById('cfgDoctorFee');
    const hvDocEl = document.getElementById('cfgHomeVisitDoctorFee');
    const labSvcEl = document.getElementById('cfgLabServiceFee');
    const labSvcClinicEl = document.getElementById('cfgLabServiceClinic');
    const showEl = document.getElementById('cfgShowFeeOnRx');

    const svcVal = svcEl ? parseFloat(svcEl.value) : FEE_SETTINGS.serviceCharge;
    const hvVal = hvEl ? parseFloat(hvEl.value) : FEE_SETTINGS.homeVisitCharge;
    const docVal = docEl ? parseFloat(docEl.value) : FEE_SETTINGS.doctorFee;
    const hvDocVal = hvDocEl ? parseFloat(hvDocEl.value) : FEE_SETTINGS.homeVisitDoctorFee;
    const labSvcVal = labSvcEl ? parseFloat(labSvcEl.value) : FEE_SETTINGS.labServiceFee;
    const labSvcClinicVal = labSvcClinicEl && labSvcClinicEl.value.trim() !== '' ? parseFloat(labSvcClinicEl.value) : 0;
    if (isNaN(svcVal) || svcVal < 0 || isNaN(hvVal) || hvVal < 0 || isNaN(docVal) || docVal < 0 || isNaN(hvDocVal) || hvDocVal < 0 || isNaN(labSvcVal) || labSvcVal < 0) {
      return alert("All system base fees must be valid non-negative numbers.");
    }
    if (isNaN(labSvcClinicVal) || labSvcClinicVal < 0 || labSvcClinicVal > labSvcVal) {
      return alert("Lab service clinic share must be between 0 and the total Lab service fee.");
    }

    FEE_SETTINGS = {
      serviceCharge: svcVal,
      homeVisitCharge: hvVal,
      doctorFee: docVal,
      homeVisitDoctorFee: hvDocVal,
      labServiceFee: labSvcVal,
      labServiceClinic: labSvcClinicVal,
      showOnPrescription: !!(showEl && showEl.checked)
    };
    localStorage.setItem('floca_fee_settings', JSON.stringify(FEE_SETTINGS));
    pushSettingToSupabase('fee_settings', FEE_SETTINGS);

    const aBadge = document.getElementById('aSaveStatus');
    if (!aBadge || aBadge.innerText.includes('Unsaved')) {
      currentServiceCharge = FEE_SETTINGS.serviceCharge;
      currentHomeVisitCharge = FEE_SETTINGS.homeVisitCharge;
      currentDoctorFee = FEE_SETTINGS.doctorFee;
      currentHomeVisitDoctorFee = FEE_SETTINGS.homeVisitDoctorFee;
      currentLabServiceFee = FEE_SETTINGS.labServiceFee;
      currentLabServiceClinic = FEE_SETTINGS.labServiceClinic;
      renderFeeCalculatorUI();
      renderSelectedLabSummary();
    }
    renderSettingsUI();
    if (showConfirm) {
      const labSvcDocVal = Math.max(0, FEE_SETTINGS.labServiceFee - FEE_SETTINGS.labServiceClinic);
      alert(`✅ Base fees updated!\n• Service Charge: ${formatKs(FEE_SETTINGS.serviceCharge)} Ks\n• Home Visit Charge: ${formatKs(FEE_SETTINGS.homeVisitCharge)} Ks\n• Doctor Fees: ${formatKs(FEE_SETTINGS.doctorFee)} Ks\n• Home Visit Doctor Fees: ${formatKs(FEE_SETTINGS.homeVisitDoctorFee)} Ks\n• Lab service: ${formatKs(FEE_SETTINGS.labServiceFee)} Ks (Clinic: ${formatKs(FEE_SETTINGS.labServiceClinic)} | Doctor: ${formatKs(labSvcDocVal)})`);
    }
  }

  function editFeeCatalogItem(idx) {
    const item = GLOBAL_FEE_CATALOG[idx];
    if (!item) return;
    editingFeeIndex = idx;
    const validCats = ['Service', 'Procedure', 'Special Examination', 'Special Investigation'];
    document.getElementById('cfgFeeCat').value = validCats.includes(item.category) ? item.category : 'Service';
    document.getElementById('cfgFeeName').value = item.name || '';
    document.getElementById('cfgFeePrice').value = item.price !== undefined ? item.price : '';
    document.getElementById('cfgFeeClinic').value = item.clinic !== undefined ? item.clinic : 0;

    const saveBtn = document.getElementById('cfgFeeSaveBtn');
    const cancelBtn = document.getElementById('cfgFeeCancelBtn');
    if (saveBtn) saveBtn.innerText = '💾 Update';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';
  }

  function cancelFeeEdit() {
    editingFeeIndex = -1;
    document.getElementById('cfgFeeCat').value = 'Procedure';
    document.getElementById('cfgFeeName').value = '';
    document.getElementById('cfgFeePrice').value = '';
    document.getElementById('cfgFeeClinic').value = '';

    const saveBtn = document.getElementById('cfgFeeSaveBtn');
    const cancelBtn = document.getElementById('cfgFeeCancelBtn');
    if (saveBtn) saveBtn.innerText = '➕ Add';
    if (cancelBtn) cancelBtn.style.display = 'none';
  }

  function addOrUpdateFeeCatalogItem() {
    const cat = document.getElementById('cfgFeeCat').value.trim() || 'Procedure';
    const name = document.getElementById('cfgFeeName').value.trim();
    const price = parseFloat(document.getElementById('cfgFeePrice').value);
    const clinicRaw = document.getElementById('cfgFeeClinic').value.trim();
    const clinic = clinicRaw === '' ? 0 : parseFloat(clinicRaw);

    if (!name || isNaN(price) || price < 0) return alert("Item name and valid total price are required.");
    if (isNaN(clinic) || clinic < 0 || clinic > price) return alert("Clinic share must be between 0 and total price.");

    const entry = { category: cat, name: name, price: price, clinic: clinic };
    if (editingFeeIndex >= 0 && editingFeeIndex < GLOBAL_FEE_CATALOG.length) {
      GLOBAL_FEE_CATALOG[editingFeeIndex] = entry;
    } else {
      GLOBAL_FEE_CATALOG.push(entry);
    }

    localStorage.setItem('floca_fee_catalog', JSON.stringify(GLOBAL_FEE_CATALOG));
    pushSettingToSupabase('fee_catalog', GLOBAL_FEE_CATALOG);
    cancelFeeEdit();
    renderFeeCalculatorUI();
    renderSettingsUI();
  }

  function removeFeeCatalogItem(idx) {
    if (editingFeeIndex === idx) cancelFeeEdit();
    GLOBAL_FEE_CATALOG.splice(idx, 1);
    localStorage.setItem('floca_fee_catalog', JSON.stringify(GLOBAL_FEE_CATALOG));
    pushSettingToSupabase('fee_catalog', GLOBAL_FEE_CATALOG);
    renderFeeCalculatorUI();
    renderSettingsUI();
  }



  // Procedure Picker Modal (Option C - Full Searchable Catalog)
  function openProcedureSelectModal() {
    const searchEl = document.getElementById('procedureModalSearchInput');
    if (searchEl) searchEl.value = '';
    renderProcedureSelectList();
    const m = document.getElementById('procedureSelectModal');
    if (m) m.style.display = 'flex';
  }

  function closeProcedureSelectModal() {
    const m = document.getElementById('procedureSelectModal');
    if (m) m.style.display = 'none';
  }

  function renderProcedureSelectList() {
    const box = document.getElementById('procedurePickerList');
    if (!box) return;
    if (GLOBAL_FEE_CATALOG.length === 0) {
      box.innerHTML = '<div style="font-size:12px; color:#64748b; padding:10px;">No procedures configured yet. Add them in Settings.</div>';
      return;
    }
    const query = (document.getElementById('procedureModalSearchInput')?.value || '').toLowerCase().trim();
    const html = GLOBAL_FEE_CATALOG.map((item, idx) => {
      const name = String(item.name || '');
      const cat = String(item.category || 'Procedure');
      if (query && !name.toLowerCase().includes(query) && !cat.toLowerCase().includes(query)) return '';
      const isSelected = currentApptFees.some(f => f.name === name && Number(f.price) === Number(item.price));
      return `
        <button type="button" class="fee-chip-btn ${isSelected ? 'selected' : ''}" style="display:flex; flex-direction:column; justify-content:space-between; align-items:flex-start; gap:4px; width:100%; padding:8px 10px; text-align:left; font-size:12px; line-height:1.3;" onclick="toggleProcedureModalItem(${idx})">
          <span style="font-weight:bold;">${isSelected ? '✓ ' : ''}${name}</span>
          <span style="display:flex; justify-content:space-between; width:100%; font-size:11px; opacity:${isSelected ? '0.92' : '0.78'}; font-weight:normal;">
            <span>${cat}</span>
            <b>${formatKs(item.price)} Ks</b>
          </span>
        </button>
      `;
    }).join('');
    box.innerHTML = html || '<div style="font-size:12px; color:#64748b; padding:10px;">No matching procedures found.</div>';
  }

  function toggleProcedureModalItem(idx) {
    toggleFeeCatalogItem(idx);
    renderProcedureSelectList();
  }

  // Injection Catalog Handlers (Settings)
  function editInjectionCatalogItem(idx) {
    const item = GLOBAL_INJECTION_CATALOG[idx];
    if (!item) return;
    editingInjIndex = idx;
    document.getElementById('cfgInjName').value = item.name || '';
    document.getElementById('cfgInjPrice').value = item.price !== undefined ? item.price : '';
    document.getElementById('cfgInjClinic').value = item.clinic !== undefined ? item.clinic : 0;

    const saveBtn = document.getElementById('cfgInjSaveBtn');
    const cancelBtn = document.getElementById('cfgInjCancelBtn');
    if (saveBtn) saveBtn.innerText = '💾 Update';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';
  }

  function cancelInjectionEdit() {
    editingInjIndex = -1;
    document.getElementById('cfgInjName').value = '';
    document.getElementById('cfgInjPrice').value = '';
    document.getElementById('cfgInjClinic').value = '';

    const saveBtn = document.getElementById('cfgInjSaveBtn');
    const cancelBtn = document.getElementById('cfgInjCancelBtn');
    if (saveBtn) saveBtn.innerText = '➕ Add';
    if (cancelBtn) cancelBtn.style.display = 'none';
  }

  function addOrUpdateInjectionCatalogItem() {
    const name = document.getElementById('cfgInjName').value.trim();
    const price = parseFloat(document.getElementById('cfgInjPrice').value);
    const clinicRaw = document.getElementById('cfgInjClinic').value.trim();
    const clinic = clinicRaw === '' ? 0 : parseFloat(clinicRaw);

    if (!name || isNaN(price) || price < 0) return alert("Injection name and valid total price are required.");
    if (isNaN(clinic) || clinic < 0 || clinic > price) return alert("Clinic share must be between 0 and total price.");

    const entry = { name: name, price: price, clinic: clinic };
    if (editingInjIndex >= 0 && editingInjIndex < GLOBAL_INJECTION_CATALOG.length) {
      GLOBAL_INJECTION_CATALOG[editingInjIndex] = entry;
    } else {
      GLOBAL_INJECTION_CATALOG.push(entry);
    }

    localStorage.setItem('floca_injection_catalog', JSON.stringify(GLOBAL_INJECTION_CATALOG));
    pushSettingToSupabase('injection_catalog', GLOBAL_INJECTION_CATALOG);
    cancelInjectionEdit();
    renderFeeCalculatorUI();
    renderSettingsUI();
  }

  function removeInjectionCatalogItem(idx) {
    if (editingInjIndex === idx) cancelInjectionEdit();
    GLOBAL_INJECTION_CATALOG.splice(idx, 1);
    localStorage.setItem('floca_injection_catalog', JSON.stringify(GLOBAL_INJECTION_CATALOG));
    pushSettingToSupabase('injection_catalog', GLOBAL_INJECTION_CATALOG);
    renderFeeCalculatorUI();
    renderSettingsUI();
  }

  // Injection Picker Modal (Visit Entry)
  function openInjectionSelectModal() {
    const searchEl = document.getElementById('injectionSearchInput');
    if (searchEl) searchEl.value = '';
    renderInjectionSelectList();
    document.getElementById('injCustomName').value = '';
    document.getElementById('injCustomPrice').value = '';
    document.getElementById('injCustomClinic').value = '';
    document.getElementById('injectionSelectModal').style.display = 'flex';
  }

  function closeInjectionSelectModal() {
    document.getElementById('injectionSelectModal').style.display = 'none';
  }

  function renderInjectionSelectList() {
    const box = document.getElementById('injectionPickerList');
    if (!box) return;
    if (GLOBAL_INJECTION_CATALOG.length === 0) {
      box.innerHTML = '<div style="font-size:12px; color:#64748b; padding:10px;">No injections configured yet. Add them in Settings → Injection Price List.</div>';
      return;
    }
    const injQuery = (document.getElementById('injectionSearchInput')?.value || '').toLowerCase().trim();
    const html = GLOBAL_INJECTION_CATALOG.map((inj, idx) => {
      if (injQuery && !String(inj.name || '').toLowerCase().includes(injQuery)) return '';
      const existing = currentApptFees.find(f => f.name === inj.name && Number(f.price) === Number(inj.price));
      const qtyBadge = existing ? ` <span style="margin-left:6px; font-weight:bold;">(×${existing.qty})</span>` : '';
      return `
        <button type="button" class="fee-chip-btn ${existing ? 'selected' : ''}" style="display:flex; justify-content:space-between; align-items:center; width:100%; padding:10px 14px; margin-bottom:6px; text-align:left;" onclick="selectInjectionItem(${idx})">
          <span>💉 ${inj.name}${qtyBadge}</span>
          <span>${formatKs(inj.price)} Ks</span>
        </button>
      `;
    }).join('');
    box.innerHTML = html || '<div style="font-size:12px; color:#64748b; padding:10px;">No matching injections found.</div>';
  }

  function selectInjectionItem(idx) {
    const inj = GLOBAL_INJECTION_CATALOG[idx];
    if (!inj) return;
    const existing = currentApptFees.find(f => f.name === inj.name && Number(f.price) === Number(inj.price));
    if (existing) {
      existing.qty = (Number(existing.qty) || 1) + 1;
    } else {
      currentApptFees.push({
        category: 'Procedure',
        name: inj.name,
        price: Number(inj.price) || 0,
        clinic: Number(inj.clinic) || 0,
        qty: 1
      });
      appendClinicalEntry('Procedure', inj.name);
    }
    markApptUnsaved();
    renderFeeCalculatorUI();
    renderInjectionSelectList();
  }

  function addCustomInjectionItem() {
    const nameEl = document.getElementById('injCustomName');
    const priceEl = document.getElementById('injCustomPrice');
    const clinicEl = document.getElementById('injCustomClinic');
    const name = nameEl.value.trim();
    const price = parseFloat(priceEl.value);
    const clinic = clinicEl.value.trim() === '' ? 0 : parseFloat(clinicEl.value);
    if (!name || isNaN(price) || price < 0) return alert("Enter a valid injection name and price.");
    if (isNaN(clinic) || clinic < 0 || clinic > price) return alert("Clinic share must be between 0 and total price.");

    currentApptFees.push({ category: 'Procedure', name: name, price: price, clinic: clinic, qty: 1 });
    appendClinicalEntry('Procedure', name);
    nameEl.value = '';
    priceEl.value = '';
    clinicEl.value = '';
    markApptUnsaved();
    renderFeeCalculatorUI();
    renderInjectionSelectList();
  }


  // ===========================================================================
  // LAB / INVESTIGATION BILLING & REQUEST FORM HELPERS
  // ===========================================================================
  function renderSelectedLabSummary() {
    const summaryEl = document.getElementById('selectedLabSummary');
    const btnTotalEl = document.getElementById('receiptBtnTotal');
    const totals = getVisitFeeTotals();
    if (btnTotalEl) btnTotalEl.innerText = formatKs(totals.grandTotal);
    if (!summaryEl) return;

    if (currentApptLabs.length === 0) {
      summaryEl.innerHTML = '';
      return;
    }
    summaryEl.innerHTML = `<div style="display:flex; flex-wrap:wrap; gap:5px; align-items:center;">` +
      currentApptLabs.map((l, idx) => `
        <span style="display:inline-flex; align-items:center; gap:5px; background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; padding:2px 8px; border-radius:12px; font-size:11px; font-weight:bold;">
          🧪 ${l.testName}${Number(l.price) > 0 ? ' (' + formatKs(l.price) + ')' : ''}
          <button type="button" style="background:none; border:none; color:#0369a1; cursor:pointer; font-weight:bold; font-size:13px; padding:0; line-height:1;" onclick="removeApptLabItem(${idx})">&times;</button>
        </span>
      `).join('') +
      `<span style="margin-left:auto; font-weight:bold; color:#0284c7; font-size:11.5px;">Labs: ${formatKs(totals.labItemsTotal)} Ks</span></div>`;
  }

  function openLabBillingModal() {
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    const searchEl = document.getElementById('labBillingSearchInput');
    if (searchEl) searchEl.value = '';
    document.getElementById('newLabCat').value = '';
    document.getElementById('newLabName').value = '';
    document.getElementById('newLabPrice').value = '';
    document.getElementById('newLabClinic').value = '';
    renderLabBillingList();
    document.getElementById('labBillingModal').style.display = 'flex';
  }

  function closeLabBillingModal() {
    document.getElementById('labBillingModal').style.display = 'none';
  }

  function renderLabBillingList() {
    const box = document.getElementById('labBillingPickerList');
    if (!box) return;

    const query = (document.getElementById('labBillingSearchInput')?.value || '').toLowerCase().trim();
    const html = GLOBAL_LAB_CATALOG.map((item, idx) => {
      const cat = String(item.category || 'General');
      const name = String(item.testName || '');
      if (query && !name.toLowerCase().includes(query) && !cat.toLowerCase().includes(query)) return '';

      const isSelected = currentApptLabs.some(l => l.testName === name);
      const price = Number(item.price) || 0;
      return `
        <button type="button" class="fee-chip-btn ${isSelected ? 'selected' : ''}" style="display:flex; flex-direction:column; justify-content:space-between; align-items:flex-start; gap:4px; width:100%; padding:8px 10px; text-align:left; font-size:12px; line-height:1.3;" onclick="toggleLabBillingItem(${idx})">
          <span style="font-weight:bold;">${isSelected ? '✓ ' : ''}${name}</span>
          <span style="display:flex; justify-content:space-between; width:100%; font-size:11px; opacity:${isSelected ? '0.92' : '0.78'}; font-weight:normal;">
            <span>${cat}</span>
            <b>${price > 0 ? formatKs(price) + ' Ks' : 'No fee'}</b>
          </span>
        </button>
      `;
    }).join('');

    box.innerHTML = html || '<div style="font-size:12px; color:#64748b; padding:10px;">No matching lab tests found. Add one below!</div>';
  }

  function toggleLabBillingItem(idx) {
    const item = GLOBAL_LAB_CATALOG[idx];
    if (!item) return;
    const existingIdx = currentApptLabs.findIndex(l => l.testName === item.testName);
    if (existingIdx >= 0) {
      const removed = currentApptLabs.splice(existingIdx, 1)[0];
      removeClinicalEntryIfUnedited('Special Investigation', removed.testName);
    } else {
      currentApptLabs.push({
        testName: item.testName,
        category: item.category || 'General',
        price: Number(item.price) || 0,
        clinic: Number(item.clinic) || 0,
        qty: 1
      });
      appendClinicalEntry('Special Investigation', item.testName);
    }
    markApptUnsaved();
    renderSelectedLabSummary();
    renderLabBillingList();
  }

  function removeApptLabItem(idx) {
    const removed = currentApptLabs.splice(idx, 1)[0];
    if (removed) removeClinicalEntryIfUnedited('Special Investigation', removed.testName);
    markApptUnsaved();
    renderSelectedLabSummary();
    const extraModal = document.getElementById('receiptExtraModal');
    if (extraModal && extraModal.style.display === 'flex') renderReceiptExtraPreview();
  }

  function addNewLabFromModal() {
    const cat = document.getElementById('newLabCat').value.trim() || 'General';
    const name = document.getElementById('newLabName').value.trim();
    const priceRaw = document.getElementById('newLabPrice').value.trim();
    const clinicRaw = document.getElementById('newLabClinic').value.trim();
    const price = priceRaw === '' ? 0 : parseFloat(priceRaw);
    const clinic = clinicRaw === '' ? 0 : parseFloat(clinicRaw);

    if (!name) return alert("Please enter a test name.");
    if (isNaN(price) || price < 0) return alert("Please enter a valid price.");
    if (isNaN(clinic) || clinic < 0 || clinic > price) return alert("Clinic share must be between 0 and total price.");

    // Save permanently to Settings catalog
    const exists = GLOBAL_LAB_CATALOG.find(l => String(l.testName || '').toLowerCase() === name.toLowerCase());
    if (!exists) {
      GLOBAL_LAB_CATALOG.push({ category: cat, testName: name, price: price, clinic: clinic });
    } else {
      exists.category = cat;
      exists.price = price;
      exists.clinic = clinic;
    }
    localStorage.setItem('floca_lab_catalog', JSON.stringify(GLOBAL_LAB_CATALOG));
    pushSettingToSupabase('lab_catalog', GLOBAL_LAB_CATALOG);

    // Also add immediately to this visit
    if (!currentApptLabs.some(l => l.testName === name)) {
      currentApptLabs.push({ testName: name, category: cat, price: price, clinic: clinic, qty: 1 });
      appendClinicalEntry('Special Investigation', name);
    }

    document.getElementById('newLabCat').value = '';
    document.getElementById('newLabName').value = '';
    document.getElementById('newLabPrice').value = '';
    document.getElementById('newLabClinic').value = '';
    markApptUnsaved();
    renderSelectedLabSummary();
    renderLabBillingList();
    renderSettingsUI();
  }

  function printLabFormDirect() {
    injectPrintBranding();
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    let testsToPrint = currentApptLabs.map(l => l.testName);
    if (testsToPrint.length === 0) {
      return alert("No lab tests selected yet. Click '➕ Add to Bill' to select investigations for the lab form.");
    }

    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;
    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? `${prefix}${rawName}` : 'N/A';

    document.getElementById('labPName').innerText = formattedName;
    document.getElementById('labPAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('labPrintDate').innerText = document.getElementById('aDate').value.trim() || formatDateOnly(new Date());
    document.getElementById('labPrintIndication').innerText = document.getElementById('aDiag').value || document.getElementById('aCc').value || 'None specified';

    const tbody = document.getElementById('labPrintRows');
    tbody.innerHTML = testsToPrint.map((test, index) => `<tr><td style="text-align: center;"><b>${index + 1}</b></td><td><b>${test}</b></td></tr>`).join('');

    document.body.className = 'printing-lab';
    window.print();
    document.body.className = '';
  }

  // Settings Lab Catalog click-to-edit handlers
  function editLabCatalogItem(idx) {
    const item = GLOBAL_LAB_CATALOG[idx];
    if (!item) return;
    editingLabIndex = idx;
    document.getElementById('cfgLabCat').value = item.category || 'General';
    document.getElementById('cfgLabTest').value = item.testName || '';
    document.getElementById('cfgLabPrice').value = item.price !== undefined ? item.price : 0;
    document.getElementById('cfgLabClinic').value = item.clinic !== undefined ? item.clinic : 0;

    const saveBtn = document.getElementById('cfgLabSaveBtn');
    const cancelBtn = document.getElementById('cfgLabCancelBtn');
    if (saveBtn) saveBtn.innerText = '💾 Update';
    if (cancelBtn) cancelBtn.style.display = 'inline-block';
  }

  function cancelLabEdit() {
    editingLabIndex = -1;
    document.getElementById('cfgLabCat').value = '';
    document.getElementById('cfgLabTest').value = '';
    document.getElementById('cfgLabPrice').value = '';
    document.getElementById('cfgLabClinic').value = '';

    const saveBtn = document.getElementById('cfgLabSaveBtn');
    const cancelBtn = document.getElementById('cfgLabCancelBtn');
    if (saveBtn) saveBtn.innerText = '➕ Add';
    if (cancelBtn) cancelBtn.style.display = 'none';
  }

  function addOrUpdateLabCatalogItem() {
    const cat = document.getElementById('cfgLabCat').value.trim() || 'General';
    const test = document.getElementById('cfgLabTest').value.trim();
    const priceRaw = document.getElementById('cfgLabPrice').value.trim();
    const clinicRaw = document.getElementById('cfgLabClinic').value.trim();
    const price = priceRaw === '' ? 0 : parseFloat(priceRaw);
    const clinic = clinicRaw === '' ? 0 : parseFloat(clinicRaw);

    if (!test) return alert("Investigation test name required.");
    if (isNaN(price) || price < 0) return alert("Price must be a valid non-negative number.");
    if (isNaN(clinic) || clinic < 0 || clinic > price) return alert("Clinic share must be between 0 and total price.");

    const entry = { category: cat, testName: test, price: price, clinic: clinic };
    if (editingLabIndex >= 0 && editingLabIndex < GLOBAL_LAB_CATALOG.length) {
      GLOBAL_LAB_CATALOG[editingLabIndex] = entry;
    } else {
      GLOBAL_LAB_CATALOG.push(entry);
    }

    localStorage.setItem('floca_lab_catalog', JSON.stringify(GLOBAL_LAB_CATALOG));
    pushSettingToSupabase('lab_catalog', GLOBAL_LAB_CATALOG);
    cancelLabEdit();
    renderSettingsUI();
    renderLabBillingList();
  }

  // Receipt Extra Items Prompt Modal
  function openReceiptExtraModal() {
    if (window.IS_RECEPTION_VIEW) {
      printReceipt();
      return;
    }
    const pId = document.getElementById('pId').value.trim();
    const aId = document.getElementById('aId').value.trim();
    if (!pId || !aId) return alert("Please select or save a Patient Profile and Appointment Visit first.");

    document.getElementById('recExtraName').value = '';
    document.getElementById('recExtraPrice').value = '';
    document.getElementById('recExtraQty').value = '1';
    renderReceiptExtraPreview();
    document.getElementById('receiptExtraModal').style.display = 'flex';
  }

  function closeReceiptExtraModal() {
    document.getElementById('receiptExtraModal').style.display = 'none';
  }

  function renderReceiptExtraPreview() {
    const listEl = document.getElementById('recExtraPreviewList');
    const totalEl = document.getElementById('recExtraTotalDisplay');
    if (!listEl || !totalEl) return;

    const totals = getVisitFeeTotals();
    let html = `
      <div class="fee-row"><span style="flex:1;"><b>${totals.baseLabel}</b></span><span>${formatKs(totals.svc)} Ks</span></div>
      <div class="fee-row"><span style="flex:1;"><b>Doctor Fees</b>${currentDoctorFoc ? ' <i>(FOC)</i>' : ''}</span><span>${currentDoctorFoc ? '0 Ks (FOC)' : formatKs(totals.docCharged) + ' Ks'}</span></div>
    `;
    currentApptFees.forEach((f, idx) => {
      html += `
        <div class="fee-row">
          <span style="flex:1;"><b>${f.name}</b> × ${f.qty}</span>
          <span>${formatKs(f.price * f.qty)} Ks</span>
          <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-weight:bold; font-size:15px;" onclick="removeApptFeeItem(${idx})">&times;</button>
        </div>
      `;
    });
    if (totals.labServiceCharged > 0) {
      html += `<div class="fee-row"><span style="flex:1;"><b>Lab service</b></span><span>${formatKs(totals.labServiceCharged)} Ks</span></div>`;
    }
    currentApptLabs.forEach((l, idx) => {
      html += `
        <div class="fee-row">
          <span style="flex:1;"><b>🧪 ${l.testName}</b> × ${l.qty || 1}</span>
          <span>${formatKs((Number(l.price) || 0) * (Number(l.qty) || 1))} Ks</span>
          <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-weight:bold; font-size:15px;" onclick="removeApptLabItem(${idx})">&times;</button>
        </div>
      `;
    });

    listEl.innerHTML = html;
    totalEl.innerText = formatKs(totals.grandTotal);
  }

  function addExtraReceiptItem() {
    const nameEl = document.getElementById('recExtraName');
    const priceEl = document.getElementById('recExtraPrice');
    const qtyEl = document.getElementById('recExtraQty');
    const name = nameEl.value.trim();
    const price = parseFloat(priceEl.value);
    const qty = Math.max(1, parseInt(qtyEl.value, 10) || 1);
    if (!name || isNaN(price) || price < 0) return alert("Enter a valid item name and price.");

    // One-off extra receipt items (like medication fees) default to 0 clinic split unless added as a procedure
    currentApptFees.push({ name: name, price: price, clinic: 0, qty: qty });
    nameEl.value = '';
    priceEl.value = '';
    qtyEl.value = '1';
    markApptUnsaved();
    renderFeeCalculatorUI();
    renderReceiptExtraPreview();
  }

  function confirmPrintReceipt() {
    closeReceiptExtraModal();
    printReceipt();
  }

  function printReceipt() {
    injectPrintBranding();
    const pId = document.getElementById('pId').value.trim();
    const aId = document.getElementById('aId').value.trim();
    if (!pId || !aId) return alert("Please select or save a Patient Profile and Appointment Visit first.");

    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;
    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? `${prefix}${rawName}` : 'N/A';

    document.getElementById('recPName').innerText = formattedName;
    document.getElementById('recPAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('recPrintDate').innerText = document.getElementById('aDate').value.trim() || formatDateOnly(new Date());
    document.getElementById('recPrintApptId').innerText = aId;

    const totals = getVisitFeeTotals();
    const rows = [
      { name: totals.baseLabel, qty: 1, price: totals.svc, amount: totals.svc, note: '' },
      { name: 'Doctor Fees', qty: 1, price: totals.docCharged, amount: totals.docCharged, note: currentDoctorFoc ? ' (FOC)' : '' }
    ];
    currentApptFees.forEach(f => {
      rows.push({
        name: f.name,
        qty: f.qty,
        price: Number(f.price) || 0,
        amount: (Number(f.price) || 0) * (Number(f.qty) || 1),
        note: ''
      });
    });
    if (totals.labServiceCharged > 0) {
      rows.push({
        name: 'Lab service',
        qty: 1,
        price: totals.labServiceCharged,
        amount: totals.labServiceCharged,
        note: ''
      });
    }
    currentApptLabs.forEach(l => {
      const p = Number(l.price) || 0;
      const q = Number(l.qty) || 1;
      if (p > 0) {
        rows.push({
          name: l.testName,
          qty: q,
          price: p,
          amount: p * q,
          note: ''
        });
      }
    });

    document.getElementById('recPrintRows').innerHTML = rows.map((r, i) => `
      <tr>
        <td style="text-align: center;">${i + 1}</td>
        <td><b>${r.name}${r.note}</b></td>
        <td style="text-align: center;">${r.qty}</td>
        <td style="text-align: right;">${formatKs(r.price)}</td>
        <td style="text-align: right;"><b>${formatKs(r.amount)}</b></td>
      </tr>
    `).join('');
    document.getElementById('recPrintTotal').innerText = formatKs(totals.grandTotal);

    document.body.className = 'printing-receipt';
    window.print();
    document.body.className = '';
  }

  let globalPatientMapCache = {};

  window.dismissDuplicateWarning = function() {
    const box = document.getElementById('duplicateWarningBox');
    if (box) box.style.display = 'none';
  };

  window.loadDuplicateProfile = function(patientId) {
    window.dismissDuplicateWarning();
    viewPatientTimeline(patientId);
  };

  window.triggerDirectMerge = function(candidateId) {
    const currentId = document.getElementById('pId').value.trim();
    if (!currentId) return;
    openMergeModal(candidateId, currentId);
  };

  let GLOBAL_QUICK_PICK_DRUGS = [
    { category: "Analgesics", drug: "Paracetamol 500mg bd" },
    { category: "Analgesics", drug: "Mefenamic Acid 500mg tds" },
    { category: "Antibiotics", drug: "Amoxicillin 500mg tds" },
    { category: "Antibiotics", drug: "Augmentin 625mg bd" },
    { category: "Antihypertensives", drug: "Amlodipine 5mg od" },
    { category: "GI / Antacids", drug: "Omeprazole 20mg bd" }
  ];
  let activeQuickCategory = "All";

  function initQuickPickChips() {
    const savedChips = localStorage.getItem('floca_quick_pick_drugs');
    if (savedChips) {
      try { GLOBAL_QUICK_PICK_DRUGS = JSON.parse(savedChips); } catch(e) {}
    }
    renderQuickPickUI();
  }

  function renderQuickPickUI() {
    const categoriesContainer = document.getElementById('quickPickCategories');
    const chipsContainer = document.getElementById('quickPickChips');
    const countBadge = document.getElementById('quickPickCount');

    if (!categoriesContainer || !chipsContainer) return;

    const categories = [...new Set(GLOBAL_QUICK_PICK_DRUGS.map(item => item.category || "General"))];

    if (!categories.includes(activeQuickCategory) && categories.length > 0) {
      activeQuickCategory = categories[0];
    }
    
    categoriesContainer.innerHTML = categories.map(cat => {
      const isActive = cat === activeQuickCategory;
      const btnStyle = isActive 
        ? 'background: #008055; color: white; border: 1px solid #008055;' 
        : 'background: #fff; color: #333; border: 1px solid #ccc;';
      return `<button type="button" style="padding: 2px 8px; font-size: 11px; border-radius: 12px; cursor: pointer; white-space: nowrap; ${btnStyle}" onclick="filterQuickPickCategory('${cat}')">${cat}</button>`;
    }).join('');

    const filtered = activeQuickCategory === "All" 
      ? GLOBAL_QUICK_PICK_DRUGS 
      : GLOBAL_QUICK_PICK_DRUGS.filter(item => item.category === activeQuickCategory);

    if (countBadge) countBadge.innerText = `(${filtered.length} drugs)`;

    if (filtered.length === 0) {
      chipsContainer.innerHTML = '<span style="font-size: 11px; color: #888;">No medications in this category.</span>';
      return;
    }

    chipsContainer.innerHTML = filtered.map(item => {
      const safeDrug = escapeJsStr(item.drug);
      return `
        <button type="button" 
          style="background: #e8f5e9; color: #155724; border: 1px solid #c3e6cb; padding: 4px 8px; border-radius: 4px; font-size: 11px; font-weight: bold; cursor: pointer; transition: all 0.2s ease;"
          onmouseover="this.style.background='#d4edda'" 
          onmouseout="this.style.background='#e8f5e9'"
          onclick="insertQuickDrug('${safeDrug}')">
          + ${item.drug}
        </button>
      `;
    }).join('');
  }

  function filterQuickPickCategory(cat) {
    activeQuickCategory = cat;
    renderQuickPickUI();
  }

  function insertQuickDrug(drugText) {
    const treatmentsInput = document.getElementById('aTreatments');
    if (!treatmentsInput) return;

    let currentVal = treatmentsInput.value.trim();
    if (currentVal.length > 0) {
      if (!currentVal.endsWith(',')) {
        currentVal += ', ';
      } else {
        currentVal += ' ';
      }
      treatmentsInput.value = currentVal + drugText;
    } else {
      treatmentsInput.value = drugText;
    }

    markApptUnsaved();
    runSafetyChecks();
  }

  let isNewPatientMode = false;

  window.addEventListener('DOMContentLoaded', () => {
    // 1. Load configuration and rules into memory
    const savedAllergies = localStorage.getItem('floca_drug_rules');
    if (savedAllergies) { try { ALLERGY_GROUPS = JSON.parse(savedAllergies); } catch(e) {} }

    const savedInteractions = localStorage.getItem('floca_interaction_rules');
    if (savedInteractions) { try { INTERACTION_RULES = JSON.parse(savedInteractions); } catch(e) {} }

    loadCatalogsFromStorage();
    updateAppHeaderAndTitle();
    initQuickPickChips();
    populateVaccineDropdown();
    initSupabaseClient();
    switchTab('todayTab');

    // 2. Attach live change listeners for autosave tracking
    ['aBp', 'aPr', 'aSpo2'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', checkVitalFlags);
        el.addEventListener('change', checkVitalFlags);
      }
    });

    const patientFields = ['pName', 'pSex', 'pAge', 'pPhone', 'pAddress', 'pPmh', 'pAllergy', 'pCurrentMeds', 'pDocNote'];
    patientFields.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', markPatientUnsaved);
        el.addEventListener('change', markPatientUnsaved);
      }
    });

    const apptFields = ['aCc', 'aHistory', 'aBp', 'aPr', 'aSpo2', 'aExam', 'aInv', 'aDiag', 'aTreatments', 'aFollowUp', 'aDocNote'];
    apptFields.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', markApptUnsaved);
        el.addEventListener('change', markApptUnsaved);
      }
    });
  });

  function loadCatalogsFromStorage() {
    try {
      const savedLab = localStorage.getItem('floca_lab_catalog');
      if (savedLab) GLOBAL_LAB_CATALOG = JSON.parse(savedLab);
      
      const savedImg = localStorage.getItem('floca_imaging_catalog');
      if (savedImg) GLOBAL_IMG_CATALOG = JSON.parse(savedImg);

      const savedRapid = localStorage.getItem('floca_rapid_catalog');
      if (savedRapid) GLOBAL_RAPID_CATALOG = JSON.parse(savedRapid);

      const savedFeeSettings = localStorage.getItem('floca_fee_settings');
      if (savedFeeSettings) FEE_SETTINGS = Object.assign({}, FEE_SETTINGS, JSON.parse(savedFeeSettings));
      currentServiceCharge = FEE_SETTINGS.serviceCharge;
      currentHomeVisitCharge = FEE_SETTINGS.homeVisitCharge;
      currentDoctorFee = FEE_SETTINGS.doctorFee;
      currentHomeVisitDoctorFee = FEE_SETTINGS.homeVisitDoctorFee !== undefined ? FEE_SETTINGS.homeVisitDoctorFee : 15000;
      currentLabServiceFee = FEE_SETTINGS.labServiceFee !== undefined ? FEE_SETTINGS.labServiceFee : 0;
      currentLabServiceClinic = FEE_SETTINGS.labServiceClinic !== undefined ? FEE_SETTINGS.labServiceClinic : 0;

      const savedFees = localStorage.getItem('floca_fee_catalog');
      if (savedFees) GLOBAL_FEE_CATALOG = JSON.parse(savedFees);

      const savedInj = localStorage.getItem('floca_injection_catalog');
      if (savedInj) GLOBAL_INJECTION_CATALOG = JSON.parse(savedInj);
      renderFeeCalculatorUI();
    } catch(e) {
      console.warn("Could not load catalogs from localStorage:", e);
    }
  }

  function updatePatientCache() {
    if (!db) return;
    const tx = db.transaction(["patients"], "readonly");
    tx.objectStore("patients").getAll().onsuccess = (e) => {
      const all = e.target.result || [];
      globalPatientMapCache = {};
      all.forEach(p => {
        if (p.name && !p.name.startsWith("[MERGED")) {
          const freshAge = getFreshAge(p);
          globalPatientMapCache[p.patientId] = { 
            name: p.name, 
            age: freshAge, 
            sex: p.sex, 
            phone: p.phone, 
            address: p.address 
          };
        }
      });
      // Refresh the queue table now that names, ages, and prefixes are loaded in memory
      renderTodayQueueUI();
    };
  }

  function resetGeminiAuditUI() {
    const outputBox = document.getElementById('geminiAuditOutput');
    if (outputBox) {
      outputBox.innerHTML = '';
      outputBox.style.display = 'none';
      outputBox.style.borderColor = '#cbd5e1';
    }
  }

  function updatePatientStatus(state, text) {
    const idBadge = document.getElementById('pIdStatus');
    const btnBadge = document.getElementById('pSaveStatus');
    if (idBadge) { idBadge.className = `status-badge badge-${state}`; idBadge.innerText = text; }
    if (btnBadge) { btnBadge.className = `status-badge badge-${state}`; btnBadge.innerText = text; }
    if (typeof updateMobilePatientBanner === 'function') updateMobilePatientBanner();
  }

  function updateApptStatus(state, text) {
    const idBadge = document.getElementById('aIdStatus');
    const btnBadge = document.getElementById('aSaveStatus');
    if (idBadge) { idBadge.className = `status-badge badge-${state}`; idBadge.innerText = text; }
    if (btnBadge) { btnBadge.className = `status-badge badge-${state}`; btnBadge.innerText = text; }
  }

  function markPatientUnsaved() { updatePatientStatus('unsaved', '🟡 Unsaved Changes'); }
  function markApptUnsaved() { updateApptStatus('unsaved', '🟡 Unsaved Changes'); }


  let db;
  const request = indexedDB.open("FlocaDatabase", 2);

  request.onupgradeneeded = function(event) {
    db = event.target.result;
    if (!db.objectStoreNames.contains("patients")) {
      const pStore = db.createObjectStore("patients", { keyPath: "patientId" });
      pStore.createIndex("name", "name", { unique: false });
    }
    if (!db.objectStoreNames.contains("appointments")) {
      const aStore = db.createObjectStore("appointments", { keyPath: "appointmentId" });
      aStore.createIndex("patientId", "patientId", { unique: false });
      aStore.createIndex("synced", "synced", { unique: false });
    }
  };

  request.onsuccess = function(event) {
    db = event.target.result;
    window.db = db; // Critical: fixes Realtime listeners checking window.db
    document.getElementById('statusMsg').innerText = "IndexedDB Ready. Working 100% Offline.";
    updateTodayAppointmentCount();
    updatePatientCache();
    renderTodayQueueUI();
    // Auto-pull changes from Supabase once local database is ready
    if (typeof pullSupabaseDeltas === 'function') {
      pullSupabaseDeltas(false);
    }
// Check if daily cold backup to Google Sheets is due
    checkAndTriggerDailySheetsBackup();
  };

  function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

    const tabMap = { 'todayTab': 0, 'searchTab': 1, 'entryTab': 2, 'settingsTab': 3 };
    const tabIndex = tabMap[tabId] !== undefined ? tabMap[tabId] : 0;
    
    const targetBtn = document.querySelectorAll('.tab-btn')[tabIndex];
    if (targetBtn) targetBtn.classList.add('active');

    const targetContent = document.getElementById(tabId);
    if (targetContent) targetContent.classList.add('active');

    if (tabId === 'todayTab') {
      renderTodayQueueUI();
    }
  }

  function setQueueToToday() {
    const picker = document.getElementById('queueDateFilter');
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    if (picker) picker.value = `${y}-${m}-${d}`;
    renderTodayQueueUI();
  }

  function renderTodayQueueUI() {
    if (!db) return;
    const tbody = document.getElementById('todayQueueResults');
    if (!tbody) return;

    // Ensure the date picker is initialized to today if empty
    const picker = document.getElementById('queueDateFilter');
    const now = new Date();
    const todayStr = formatDateOnly(now);

    if (picker && !picker.value) {
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      picker.value = `${y}-${m}-${d}`;
    }

    // Convert picker value (YYYY-MM-DD) to app format (DD/MM/YYYY)
    let selectedDateStr = todayStr;
    if (picker && picker.value) {
      const parts = picker.value.split('-');
      if (parts.length === 3) {
        selectedDateStr = `${parts[2]}/${parts[1]}/${parts[0]}`;
      }
    }

    const heading = document.getElementById('queueTabHeading');
    if (heading) {
      heading.innerText = (selectedDateStr === todayStr) 
        ? `📅 Today's Appointments (${selectedDateStr})` 
        : `📅 Appointments on ${selectedDateStr}`;
    }

    const tx = db.transaction(["appointments"], "readonly");
    const aStore = tx.objectStore("appointments");
    const req = aStore.getAll();

    req.onsuccess = function() {
      const allAppts = req.result || [];
      const filteredAppts = allAppts.filter(a => {
        if (!a.date) return false;
        const apptDateStr = String(a.date).includes('/') ? String(a.date).trim() : formatDateOnly(a.date);
        return apptDateStr === selectedDateStr;
      });

      const docFeeBadge = document.getElementById('todayDocFeeTotalBadge');
      if (docFeeBadge && !window.IS_RECEPTION_VIEW) {
        const totalDocFees = filteredAppts.reduce((sum, a) => {
          const fallbackDocFee = a.isHomeVisit
            ? (Number(FEE_SETTINGS.homeVisitDoctorFee) || 15000)
            : (Number(FEE_SETTINGS.doctorFee) || 0);
          const docConsult = a.doctorFoc
            ? 0
            : (Number(a.doctorFee) > 0 ? Number(a.doctorFee) : fallbackDocFee);

          const feeItems = Array.isArray(a.feeItems) ? a.feeItems : [];
          const procDocShare = feeItems.reduce((s, f) => {
            const qty = Number(f.qty) || 1;
            return s + ((Number(f.price) || 0) - (Number(f.clinic) || 0)) * qty;
          }, 0);

          const labItems = Array.isArray(a.labItems) ? a.labItems : [];
          const labDocShare = labItems.reduce((s, l) => {
            const qty = Number(l.qty) || 1;
            return s + ((Number(l.price) || 0) - (Number(l.clinic) || 0)) * qty;
          }, 0);

          const labSvcFee = labItems.length > 0 ? (Number(a.labServiceFee) || 0) : 0;
          const labSvcClinic = labItems.length > 0 ? Math.min(labSvcFee, Number(a.labServiceClinic) || 0) : 0;
          const labSvcDocShare = Math.max(0, labSvcFee - labSvcClinic);

          const visitDocTotal = docConsult + procDocShare + labDocShare + labSvcDocShare;
          return sum + (isNaN(visitDocTotal) ? 0 : visitDocTotal);
        }, 0);
        docFeeBadge.innerText = `👨‍⚕️ Doctor Fees: ${formatKs(totalDocFees)} Ks`;
      }

      if (filteredAppts.length === 0) {
        tbody.innerHTML = window.IS_MOBILE_VIEW
          ? `<div class="m-empty">No appointments recorded for ${selectedDateStr}.</div>`
          : `<tr><td colspan="8" style="text-align: center; color: #888; padding: 20px;">No appointments recorded for ${selectedDateStr}.</td></tr>`;
        return;
      }

      filteredAppts.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

      if (window.IS_MOBILE_VIEW) {
        tbody.innerHTML = filteredAppts.map((a, idx) => {
          const pInfo = globalPatientMapCache[a.patientId] || {};
          const prefix = getMyanmarPrefix(pInfo.age, pInfo.sex);
          const pName = pInfo.name ? `${prefix}${pInfo.name}` : (a.patientName || 'Unknown Patient');
          const ageSex = `${pInfo.age || '-'} / ${pInfo.sex || '-'}`;
          const vitals = [];
          if (a.bp) vitals.push(`BP ${a.bp}`);
          if (a.pr) vitals.push(`PR ${a.pr}`);
          if (a.spo2) vitals.push(`SpO2 ${a.spo2}%`);
          const invText = (a.investigations && a.investigations.toUpperCase() !== 'NR') ? a.investigations : '';
          const noteText = (!window.IS_RECEPTION_VIEW && a.doctorNote && a.doctorNote.toUpperCase() !== 'NR') ? a.doctorNote : '';
          const recTotalBadge = window.IS_RECEPTION_VIEW ? `<span class="m-pill m-pill-green">${formatKs(a.feeTotal || 0)} Ks</span>` : '';
          const rxShort = (window.IS_RECEPTION_VIEW && a.treatments && a.treatments.trim()) ? `<div class="m-card-sub">💊 ${a.treatments}</div>` : '';
          return `
            <div class="m-card" onclick="selectApptFromSearch('${a.patientId}', '${a.appointmentId}')">
              <div class="m-card-top">
                <span class="m-card-title">#${idx + 1} · ${pName}</span>
                <div style="display:flex; gap:4px; align-items:center;">
                  ${a.isHomeVisit ? '<span class="m-pill m-pill-blue">🏠 Home</span>' : ''}
                  ${recTotalBadge}
                </div>
              </div>
              <div class="m-card-meta">${ageSex} · ${a.chiefComplaint || '-'}</div>
              ${a.diagnosis && !window.IS_RECEPTION_VIEW ? `<div class="m-card-dx">${a.diagnosis}</div>` : ''}
              ${rxShort}
              ${!window.IS_RECEPTION_VIEW && vitals.length ? `<div class="m-chip-row">${vitals.map(v => `<span class="m-chip">${v}</span>`).join('')}</div>` : ''}
              ${!window.IS_RECEPTION_VIEW && invText ? `<div class="m-card-sub">🧪 ${invText}</div>` : ''}
              ${noteText ? `<div class="m-card-sub">📝 ${noteText}</div>` : ''}
            </div>
          `;
        }).join('');
      } else {
        tbody.innerHTML = filteredAppts.map((a, idx) => {
          const pInfo = globalPatientMapCache[a.patientId] || {};
          const prefix = getMyanmarPrefix(pInfo.age, pInfo.sex);
          const pName = pInfo.name ? `${prefix}${pInfo.name}` : (a.patientName || 'Unknown Patient');
          const ageSex = `${pInfo.age || '-'} / ${pInfo.sex || '-'}`;

          const vitals = [];
          if (a.bp) vitals.push(`BP: ${a.bp}`);
          if (a.pr) vitals.push(`PR: ${a.pr}`);
          if (a.spo2) vitals.push(`SpO2: ${a.spo2}%`);
          const vitalsStr = vitals.join(' | ') || '-';

          return `
            <tr class="clickable" onclick="selectApptFromSearch('${a.patientId}', '${a.appointmentId}')">
              <td style="text-align: center; font-weight: bold; color: #008055;">#${idx + 1}</td>
              <td><b>${pName}</b>${a.isHomeVisit ? ' <span style="font-size:10px; background:#e0f2fe; color:#0369a1; border:1px solid #bae6fd; padding:1px 6px; border-radius:8px; font-weight:bold;">🏠 Home Visit</span>' : ''}<br><small style="color:#666;">ID: ${a.patientId}</small></td>
              <td>${ageSex}</td>
              <td>${a.chiefComplaint || '-'}</td>
              <td>${vitalsStr}</td>
              <td><b style="color: #008055;">${a.diagnosis || '-'}</b></td>
              <td>${a.investigations || '-'}</td>
              <td>${a.doctorNote || '-'}</td>
            </tr>
          `;
        }).join('');
      }
    };
  }

  function openSettingsModal() {
    renderSettingsUI();
    document.getElementById('settingsModal').style.display = 'flex';
  }

  function closeSettingsModal() {
    document.getElementById('settingsModal').style.display = 'none';
  }

  function parseDrugList(rawText) {
    if (!rawText || !rawText.trim()) return [];
    return rawText.split(',').map(item => item.trim()).filter(Boolean);
  }

  function generateTimeId(prefix) {
    const now = new Date();
    const yy = String(now.getFullYear()).slice(-2);
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const min = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    return `${prefix}-${yy}${mm}${dd}-${hh}${min}${ss}`;
  }

  function getMyanmarPrefix(age, sex) {
    const ageNum = parseInt(age, 10);
    const isMale = String(sex).toLowerCase() === 'male';
    if (isNaN(ageNum)) return '';
    if (isMale) {
      if (ageNum <= 20) return 'Mg ';
      if (ageNum <= 40) return 'Ko ';
      return 'U ';
    } else {
      if (ageNum <= 40) return 'Ma ';
      return 'Daw ';
    }
  }

  function expandDrugGroup(item) {
    if (!item) return [];
    const cleanItem = item.toLowerCase().trim().replace(/[_]/g, ' ');
    let list = [cleanItem];
    
    Object.keys(ALLERGY_GROUPS).forEach(groupKey => {
      const cleanKey = groupKey.toLowerCase().trim().replace(/[_]/g, ' ');
      if (cleanItem === cleanKey || cleanItem.includes(cleanKey)) {
        const groupMembers = ALLERGY_GROUPS[groupKey].map(m => m.toLowerCase().trim());
        list = list.concat(groupMembers);
      }
    });
    return [...new Set(list)];
  }

  function formatAsBullets(text, fallbackText = 'None') {
    if (!text || !text.trim()) return fallbackText;
    const items = text.split(',').map(s => s.trim()).filter(Boolean);
    if (items.length <= 1) return text;
    return items.map(item => `• ${item}`).join('\n');
  }

  function escapeJsStr(str) {
    return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '&quot;');
  }

  function cleanDrugName(raw) {
    if (!raw) return '';
    return raw.toLowerCase()
      .replace(/\d+(\.\d+)?\s*(mg|g|mcg|ml|iu|mEq|%)/gi, '')
      .replace(/\b(od|bd|tds|tid|qid|qds|hs|stat|prn|po|iv|im)\b/gi, '')
      .replace(/[^a-z0-9\s-]/gi, '')
      .trim();
  }

  function confirmDiscardUnsaved() {
    const pBadge = document.getElementById('pSaveStatus');
    const aBadge = document.getElementById('aSaveStatus');
    const pUnsaved = pBadge && pBadge.innerText.includes('Unsaved');
    const aUnsaved = aBadge && aBadge.innerText.includes('Unsaved');

    if (pUnsaved || aUnsaved) {
      return confirm("⚠️ WARNING: You have unsaved changes in the current form!\n\nDo you want to discard your unsaved edits and switch?");
    }
    return true;
  }

  function updateTodayAppointmentCount() {
    if (!db) return;
    const todayStr = formatDateOnly(new Date());
    const tx = db.transaction(["appointments"], "readonly");
    const aStore = tx.objectStore("appointments");
    const request = aStore.getAll();

    request.onsuccess = function() {
      const allAppts = request.result || [];
      const todayCount = allAppts.filter(a => {
        if (!a.date) return false;
        const apptDateStr = String(a.date).includes('/') ? String(a.date).trim() : formatDateOnly(a.date);
        return apptDateStr === todayStr;
      }).length;

      const badge = document.getElementById('todayApptBadge');
      if (badge) badge.innerText = `📅 Today's Visits: ${todayCount}`;
    };
  }

  function runSafetyChecks() {
    if (window.IS_RECEPTION_VIEW) return;
    checkAllergyFlags();
    checkInteractionFlags();
  }

  function checkAllergyFlags() {
    const allergyText = document.getElementById('pAllergy').value.trim();
    const currentMedsText = document.getElementById('pCurrentMeds').value;
    const newTreatmentsText = document.getElementById('aTreatments').value;
    
    const warningBox = document.getElementById('allergyWarningBox');
    const clearBox = document.getElementById('allergyClearBox');

    const parsedHomeMeds = parseDrugList(currentMedsText);
    const parsedTreatments = parseDrugList(newTreatmentsText);
    const rawAllPrescribed = [...new Set([...parsedHomeMeds, ...parsedTreatments])];

    const isAllergyClearedOrDefault = !allergyText || allergyText.toUpperCase() === "NKDA" || allergyText.toUpperCase() === "NR";

    if (rawAllPrescribed.length === 0 || isAllergyClearedOrDefault) {
      warningBox.style.display = 'none';
      clearBox.style.display = 'none';
      return;
    }

    const cleanPrescribed = rawAllPrescribed.map(d => ({ raw: d, clean: cleanDrugName(d) })).filter(d => d.clean.length > 0);
    const parsedAllergies = parseDrugList(allergyText);
    let warnings = [];

    parsedAllergies.forEach(allergyRaw => {
      const allergyToken = cleanDrugName(allergyRaw);
      if (!allergyToken) return;
      const expandedGroup = expandDrugGroup(allergyToken);

      expandedGroup.forEach(targetDrug => {
        const cleanTarget = cleanDrugName(targetDrug);
        if (!cleanTarget) return;

        cleanPrescribed.forEach(p => {
          if (p.clean.includes(cleanTarget) || cleanTarget.includes(p.clean)) {
            const isDirectMatch = cleanTarget === allergyToken;
            if (isDirectMatch) {
              warnings.push(`🚨 ALLERGY ALERT: Patient is allergic to "${allergyRaw.toUpperCase().trim()}"! (Prescribed: ${p.raw})`);
            } else {
              warnings.push(`⚠️ CROSS-ALLERGY ALERT: "${p.raw.toUpperCase()}" belongs to the ${allergyRaw.toUpperCase().trim()} class!`);
            }
          }
        });
      });
    });

    const uniqueWarnings = [...new Set(warnings)];
    if (uniqueWarnings.length > 0) {
      warningBox.innerHTML = uniqueWarnings.join('<br>');
      warningBox.style.display = 'block';
      clearBox.style.display = 'none';
    } else {
      warningBox.style.display = 'none';
      clearBox.style.display = rawAllPrescribed.length > 0 ? 'block' : 'none';
    }
  }

  function checkInteractionFlags() {
    const currentMedsText = document.getElementById('pCurrentMeds').value;
    const newTreatmentsText = document.getElementById('aTreatments').value;

    const warningBox = document.getElementById('interactionWarningBox');
    const clearBox = document.getElementById('interactionClearBox');

    const parsedHomeMeds = parseDrugList(currentMedsText);
    const parsedTreatments = parseDrugList(newTreatmentsText);
    const rawAllActiveDrugs = [...new Set([...parsedHomeMeds, ...parsedTreatments])];

    if (rawAllActiveDrugs.length < 2 || typeof INTERACTION_RULES === 'undefined' || !Array.isArray(INTERACTION_RULES)) {
      warningBox.style.display = 'none';
      clearBox.style.display = rawAllActiveDrugs.length >= 2 ? 'block' : 'none';
      return;
    }

    const cleanActive = rawAllActiveDrugs.map(d => ({ raw: d, clean: cleanDrugName(d) })).filter(d => d.clean.length > 0);
    let interactionWarnings = [];

    INTERACTION_RULES.forEach(rule => {
      const groupADrugs = expandDrugGroup(rule.drugA).map(cleanDrugName);
      const groupBDrugs = expandDrugGroup(rule.drugB).map(cleanDrugName);

      const matchedA = cleanActive.find(p => groupADrugs.some(aDrug => aDrug && p.clean.includes(aDrug)));
      const matchedB = cleanActive.find(p => groupBDrugs.some(bDrug => bDrug && p.clean.includes(bDrug)));

      if (matchedA && matchedB && matchedA.clean !== matchedB.clean) {
        const isAFromHome = parsedHomeMeds.some(p => cleanDrugName(p) === matchedA.clean);
        const isBFromHome = parsedHomeMeds.some(p => cleanDrugName(p) === matchedB.clean);

        let contextTag = "";
        if (isAFromHome && isBFromHome) {
          contextTag = " (Home Med vs. Home Med)";
        } else if (isAFromHome || isBFromHome) {
          contextTag = " (Current Med + New Prescriptions)";
        } else {
          contextTag = " (New Prescriptions Combo)";
        }

        interactionWarnings.push(
          `⚡ DRUG INTERACTION${contextTag}: <b>${matchedA.raw.toUpperCase()}</b> + <b>${matchedB.raw.toUpperCase()}</b> [${rule.severity || 'Caution Risk'}]`
        );
      }
    });

    const uniqueInteractions = [...new Set(interactionWarnings)];
    if (uniqueInteractions.length > 0) {
      warningBox.innerHTML = uniqueInteractions.join('<br>');
      warningBox.style.display = 'block';
      clearBox.style.display = 'none';
    } else {
      warningBox.style.display = 'none';
      clearBox.style.display = 'block';
    }
  }

  let dupCheckTimeout;
  function triggerDuplicateCheck() {
    clearTimeout(dupCheckTimeout);
    dupCheckTimeout = setTimeout(checkForDuplicatePatients, 350);
  }

  function checkForDuplicatePatients() {
    if (!isNewPatientMode) {
      dismissDuplicateWarning();
      return;
    }

    const nameInput = document.getElementById('pName').value.trim().toLowerCase();
    const sexInput = document.getElementById('pSex').value;
    const ageInput = parseInt(document.getElementById('pAge').value.trim(), 10);
    const pmhInput = document.getElementById('pPmh').value.trim().toLowerCase();

    const warningBox = document.getElementById('duplicateWarningBox');
    const candidatesList = document.getElementById('duplicateCandidatesList');

    if (!nameInput || nameInput.length < 2 || !db) {
      warningBox.style.display = 'none';
      return;
    }

    const txP = db.transaction(["patients"], "readonly");
    txP.objectStore("patients").getAll().onsuccess = function(e) {
      const allPatients = e.target.result || [];
      const currentpId = document.getElementById('pId').value.trim();

      const matches = allPatients.filter(p => {
        if (p.patientId === currentpId) return false;
        if (!p.name || p.name.startsWith("[MERGED")) return false;

        const pNameClean = (p.name || '').toLowerCase();
        const pSexClean = p.sex || '';
        const pAgeClean = parseInt(getFreshAge(p), 10);
        const pPmhClean = (p.pmh || '').toLowerCase();

        const nameMatch = pNameClean.includes(nameInput) || nameInput.includes(pNameClean);
        const sexMatch = pSexClean === sexInput;
        const ageMatch = !isNaN(ageInput) && !isNaN(pAgeClean) && Math.abs(ageInput - pAgeClean) <= 1;
        
        let pmhMatch = false;
        if (pmhInput && pPmhClean && pmhInput !== 'nr' && pPmhClean !== 'nr') {
          const inputTokens = pmhInput.split(/[\s,]+/).filter(t => t.length > 2);
          pmhMatch = inputTokens.some(token => pPmhClean.includes(token));
        }

        return nameMatch && (sexMatch || ageMatch || pmhMatch);
      });

      if (matches.length === 0) {
        warningBox.style.display = 'none';
        return;
      }

      const topMatches = matches.slice(0, 3);
      const txA = db.transaction(["appointments"], "readonly");
      const apptStore = txA.objectStore("appointments");
      const apptIndex = apptStore.index("patientId");

      const fetchPromises = topMatches.map(patient => {
        return new Promise(resolve => {
          const req = apptIndex.getAll(patient.patientId);
          req.onsuccess = function(evt) {
            const appts = evt.target.result || [];
            if (appts.length === 0) {
              resolve({ patient: patient, lastVisit: null });
              return;
            }

            const parseSafeDate = (dateStr) => {
              if (!dateStr) return 0;
              const parts = String(dateStr).split('/');
              if (parts.length === 3) {
                return new Date(parts[2], parts[1] - 1, parts[0]).getTime() || 0;
              }
              return new Date(dateStr).getTime() || 0;
            };

            appts.sort((a, b) => parseSafeDate(b.date) - parseSafeDate(a.date));
            resolve({ patient: patient, lastVisit: appts[0] });
          };
          req.onerror = function() {
            resolve({ patient: patient, lastVisit: null });
          };
        });
      });

      Promise.all(fetchPromises).then(results => {
        candidatesList.innerHTML = results.map(item => {
          const p = item.patient;
          const freshAge = getFreshAge(p);
          const prefix = getMyanmarPrefix(freshAge, p.sex);
          const fullName = `${prefix}${p.name}`;

          let lastVisitText = '<span style="color: #888;">No recorded visits</span>';
          if (item.lastVisit) {
            const vDate = formatDateOnly(item.lastVisit.date);
            const vDx = item.lastVisit.diagnosis || item.lastVisit.chiefComplaint || 'Unspecified Visit';
            lastVisitText = `<b>${vDate}</b> — <i>${vDx}</i>`;
          }

          return `
            <div style="margin-top: 6px; padding: 8px; background: white; border: 1px solid #ffeeba; border-radius: 4px; display: flex; justify-content: space-between; align-items: center; gap: 8px;">
              <div style="font-size: 12px; line-height: 1.4;">
                <b>${fullName}</b> (${p.sex}, ${freshAge} yrs) | ID: <span style="font-family: monospace;">${p.patientId}</span><br>
                <span style="color: #555;">Phone: ${p.phone || 'NR'} | Addr: ${p.address || 'NR'}</span><br>
                <span style="color: #555;">PMH: ${p.pmh || 'NR'}</span><br>
                <span style="color: #008055; font-size: 11px;">🕒 Last Visit: ${lastVisitText}</span>
              </div>
              <div style="display: flex; flex-direction: column; gap: 4px;">
                <button type="button" class="action-btn" style="background-color: #008055; padding: 4px 8px; font-size: 11px; width: auto; white-space: nowrap;" onclick="loadDuplicateProfile('${p.patientId}')">
                  📂 Load Profile
                </button>
                <button type="button" class="action-btn" style="background-color: #d97706; padding: 3px 6px; font-size: 10px; width: auto; white-space: nowrap;" onclick="triggerDirectMerge('${p.patientId}')">
                  🔀 Merge with this
                </button>
              </div>
            </div>
          `;
        }).join('');

        warningBox.style.display = 'block';
      });
    };
  }

  function checkVitalFlags() {
    const bpInput = document.getElementById('aBp');
    const prInput = document.getElementById('aPr');
    const spo2Input = document.getElementById('aSpo2');

    if (bpInput) {
      const bpVal = bpInput.value.trim();
      const bpMatch = bpVal.match(/^(\d{2,3})\s*\/\s*(\d{2,3})$/);
      if (bpMatch) {
        const sys = parseInt(bpMatch[1], 10);
        const dia = parseInt(bpMatch[2], 10);
        if (sys >= 140 || dia >= 90) {
          bpInput.style.backgroundColor = '#f8d7da';
          bpInput.style.borderColor = '#d9534f';
          bpInput.title = '⚠️ High Blood Pressure (Hypertension Threshold)';
        } else if (sys < 90 || dia < 60) {
          bpInput.style.backgroundColor = '#fff3cd';
          bpInput.style.borderColor = '#ffeeba';
          bpInput.title = '⚠️ Low Blood Pressure (Hypotension)';
        } else {
          bpInput.style.backgroundColor = '#d4edda';
          bpInput.style.borderColor = '#ccc';
          bpInput.title = 'Normal BP';
        }
      } else {
        bpInput.style.backgroundColor = '';
        bpInput.style.borderColor = '#ccc';
        bpInput.title = '';
      }
    }

    if (prInput) {
      const prVal = parseInt(prInput.value.trim(), 10);
      if (!isNaN(prVal)) {
        if (prVal > 100 || prVal < 50) {
          prInput.style.backgroundColor = '#f8d7da';
          prInput.style.borderColor = '#d9534f';
          prInput.title = prVal > 100 ? '⚠️ Tachycardia (>100 bpm)' : '⚠️ Bradycardia (<50 bpm)';
        } else {
          prInput.style.backgroundColor = '#d4edda';
          prInput.style.borderColor = '#ccc';
          prInput.title = 'Normal Pulse Rate';
        }
      } else {
        prInput.style.backgroundColor = '';
        prInput.style.borderColor = '#ccc';
        prInput.title = '';
      }
    }

    if (spo2Input) {
      const spo2Val = parseFloat(spo2Input.value.trim());
      if (!isNaN(spo2Val)) {
        if (spo2Val < 95) {
          spo2Input.style.backgroundColor = '#f8d7da';
          spo2Input.style.borderColor = '#d9534f';
          spo2Input.title = '🚨 Desaturation / Hypoxia Alert (<95%)';
        } else {
          spo2Input.style.backgroundColor = '#d4edda';
          spo2Input.style.borderColor = '#ccc';
          spo2Input.title = 'Normal Oxygen Saturation';
        }
      } else {
        spo2Input.style.backgroundColor = '';
        spo2Input.style.borderColor = '#ccc';
        spo2Input.title = '';
      }
    }
  }

  function generateNextPatientId() {
    if (!confirmDiscardUnsaved()) return;

    isNewPatientMode = true;
    resetGeminiAuditUI();

    window.dismissDuplicateWarning();
    const nextId = generateTimeId("P");
    document.getElementById('pId').value = nextId;
    document.getElementById('pName').value = '';
    document.getElementById('pSex').value = 'Male';
    document.getElementById('pAge').value = '';
    document.getElementById('pPhone').value = '';
    document.getElementById('pAddress').value = '';
    
    document.getElementById('pPmh').value = 'NR';
    document.getElementById('pAllergy').value = 'NKDA';
    document.getElementById('pCurrentMeds').value = 'NR';
    document.getElementById('pDocNote').value = 'NR';

    document.getElementById('appointmentTimeline').innerHTML = '<tr><td colspan="10">New patient. No past appointments.</td></tr>';

    updatePatientStatus('unsaved', '🟡 Unsaved Changes');
    runSafetyChecks();
    forceNewAppointmentId();
  }

  function forceNewAppointmentId() {
    const nextId = generateTimeId("A");
    document.getElementById('aId').value = nextId;
    document.getElementById('aDate').value = formatDateOnly(new Date());
    document.getElementById('aCc').value = '';
    document.getElementById('aHistory').value = '';
    document.getElementById('aBp').value = '';
    document.getElementById('aPr').value = '';
    document.getElementById('aSpo2').value = '';
    document.getElementById('aExam').value = '';
    document.getElementById('aInv').value = 'NR';
    document.getElementById('aDiag').value = '';
    document.getElementById('aTreatments').value = '';
    document.getElementById('aFollowUp').value = 'PRN';
    document.getElementById('aDocNote').value = 'NR';
    currentApptFees = [];
    currentApptLabs = [];
    currentDoctorFoc = false;
    currentIsHomeVisit = false;
    currentServiceCharge = FEE_SETTINGS.serviceCharge;
    currentHomeVisitCharge = FEE_SETTINGS.homeVisitCharge;
    currentDoctorFee = FEE_SETTINGS.doctorFee;
    currentHomeVisitDoctorFee = FEE_SETTINGS.homeVisitDoctorFee !== undefined ? FEE_SETTINGS.homeVisitDoctorFee : 15000;
    currentLabServiceFee = FEE_SETTINGS.labServiceFee !== undefined ? FEE_SETTINGS.labServiceFee : 0;
    currentLabServiceClinic = FEE_SETTINGS.labServiceClinic !== undefined ? FEE_SETTINGS.labServiceClinic : 0;
    renderFeeCalculatorUI();
    renderSelectedLabSummary();

    updateApptStatus('unsaved', '🟡 Unsaved Changes');
    runSafetyChecks();
    checkVitalFlags();
  }

  function generateNextAppointmentId() {
    if (!confirmDiscardUnsaved()) return;
    forceNewAppointmentId();
  }

// ===========================================================================
  // SUPABASE REALTIME & DELTA ENGINE
  // ===========================================================================
  let supabaseClient = null;

  function initSupabaseClient() {
    const sbUrl = localStorage.getItem('floca_supabase_url');
    const sbKey = localStorage.getItem('floca_supabase_key');
    const badge = document.getElementById('supabaseStatusBadge');

    if (!sbUrl || !sbKey || typeof supabase === 'undefined') {
      if (badge) {
        badge.style.background = '#e2e8f0';
        badge.style.color = '#475569';
        badge.innerText = '⚡ Deltabase: Not Configured';
      }
      return;
    }

    try {
      supabaseClient = supabase.createClient(sbUrl, sbKey);
      if (badge) {
        badge.style.background = '#d4edda';
        badge.style.color = '#155724';
        badge.innerText = '⚡ Deltabase: Online';
      }

      setupSupabaseRealtimeSubscriptions();
      pullSupabaseDeltas(false);

      window.addEventListener('online', () => {
        const b = document.getElementById('supabaseStatusBadge');
        if (b) {
          b.style.background = '#d4edda';
          b.style.color = '#155724';
          b.innerText = '⚡ Deltabase: Online';
        }
        pushPendingToSupabase();
        pullSupabaseDeltas(false);
      });

      window.addEventListener('offline', () => {
        const b = document.getElementById('supabaseStatusBadge');
        if (b) {
          b.style.background = '#fff3cd';
          b.style.color = '#856404';
          b.innerText = '⚡ Deltabase: Working Offline';
        }
      });

      // Auto-pull whenever you switch to or click into the desktop app window
      window.addEventListener('focus', () => {
        if (navigator.onLine) pullSupabaseDeltas(false);
      });
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && navigator.onLine) {
          pullSupabaseDeltas(false);
        }
      });

      // Periodic 30-second bidirectional heartbeat (both pushes and pulls)
      setInterval(() => {
        if (navigator.onLine) {
          pushPendingToSupabase();
          pullSupabaseDeltas(false);
        }
      }, 30000);

    } catch(err) {
      console.error("Supabase init error:", err);
      if (badge) {
        badge.style.background = '#f8d7da';
        badge.style.color = '#721c24';
        badge.innerText = '⚡ Deltabase: Error';
      }
    }
  }

// Push an individual setting key directly to Supabase
  async function pushSettingToSupabase(key, value) {
    if (!supabaseClient) return;
    try {
      const payload = {
        setting_key: key,
        setting_val: value,
        updated_at: Date.now()
      };
      await supabaseClient.from('clinic_settings').upsert(payload);
    } catch(err) {
      console.warn(`Failed to push setting ${key} to Supabase:`, err);
    }
  }

  function localApptToSbPayload(a, updatedAtOverride) {
    const pInfo = globalPatientMapCache[a.patientId] || {};
    return {
      appointment_id: String(a.appointmentId || "").trim(),
      patient_id: String(a.patientId || "").trim(),
      patient_name: pInfo.name || a.patientName || "",
      sex: pInfo.sex || a.sex || "",
      date: a.date || "",
      chief_complaint: a.chiefComplaint || "Routine consultation",
      history: a.history || "",
      bp: a.bp || "",
      pr: a.pr || "",
      spo2: a.spo2 || "",
      examinations: a.examinations || "",
      investigations: a.investigations || "NR",
      diagnosis: a.diagnosis || a.chiefComplaint || "",
      treatments: a.treatments || "",
      follow_up: a.followUp || "PRN",
      doctor_note: a.doctorNote || "NR",
      is_home_visit: !!a.isHomeVisit,
      service_charge: a.serviceCharge !== undefined && a.serviceCharge !== null ? Number(a.serviceCharge) : 0,
      home_visit_charge: a.homeVisitCharge !== undefined && a.homeVisitCharge !== null ? Number(a.homeVisitCharge) : 0,
      doctor_fee: a.doctorFee !== undefined && a.doctorFee !== null ? Number(a.doctorFee) : 0,
      doctor_foc: !!a.doctorFoc,
      fee_items: Array.isArray(a.feeItems) ? a.feeItems : [],
      lab_service_fee: a.labServiceFee !== undefined && a.labServiceFee !== null ? Number(a.labServiceFee) : 0,
      lab_service_clinic: a.labServiceClinic !== undefined && a.labServiceClinic !== null ? Number(a.labServiceClinic) : 0,
      lab_items: Array.isArray(a.labItems) ? a.labItems : [],
      lab_total: a.labTotal !== undefined && a.labTotal !== null ? Number(a.labTotal) : 0,
      fee_total: a.feeTotal !== undefined && a.feeTotal !== null ? Number(a.feeTotal) : 0,
      clinic_total: a.clinicTotal !== undefined && a.clinicTotal !== null ? Number(a.clinicTotal) : 0,
      doctor_total: a.doctorTotal !== undefined && a.doctorTotal !== null ? Number(a.doctorTotal) : 0,
      updated_at: updatedAtOverride !== undefined ? updatedAtOverride : (a.updatedAt || Date.now())
    };
  }

  function sbRowToLocalAppt(a) {
    return {
      appointmentId: a.appointment_id,
      patientId: a.patient_id,
      patientName: a.patient_name || "",
      sex: a.sex || "",
      date: a.date || "",
      chiefComplaint: a.chief_complaint || "",
      history: a.history || "",
      bp: a.bp || "",
      pr: a.pr || "",
      spo2: a.spo2 || "",
      examinations: a.examinations || "",
      investigations: a.investigations || "NR",
      diagnosis: a.diagnosis || "",
      treatments: a.treatments || "",
      followUp: a.follow_up || "PRN",
      doctorNote: a.doctor_note || "NR",
      isHomeVisit: !!a.is_home_visit,
      serviceCharge: Number(a.service_charge) > 0 ? Number(a.service_charge) : undefined,
      homeVisitCharge: Number(a.home_visit_charge) > 0 ? Number(a.home_visit_charge) : undefined,
      doctorFee: Number(a.doctor_fee) > 0 ? Number(a.doctor_fee) : undefined,
      doctorFoc: !!a.doctor_foc,
      feeItems: Array.isArray(a.fee_items) ? a.fee_items : [],
      labServiceFee: a.lab_service_fee !== undefined && a.lab_service_fee !== null ? Number(a.lab_service_fee) : 0,
      labServiceClinic: a.lab_service_clinic !== undefined && a.lab_service_clinic !== null ? Number(a.lab_service_clinic) : 0,
      labItems: Array.isArray(a.lab_items) ? a.lab_items : [],
      labTotal: a.lab_total !== undefined && a.lab_total !== null ? Number(a.lab_total) : 0,
      feeTotal: a.fee_total !== undefined && a.fee_total !== null ? Number(a.fee_total) : 0,
      clinicTotal: a.clinic_total !== undefined && a.clinic_total !== null ? Number(a.clinic_total) : 0,
      doctorTotal: a.doctor_total !== undefined && a.doctor_total !== null ? Number(a.doctor_total) : 0,
      updatedAt: a.updated_at,
      type: "appointment",
      synced: 1
    };
  }

  function setupSupabaseRealtimeSubscriptions() {
    if (!supabaseClient) return;

    supabaseClient
      .channel('schema-db-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'patients' }, payload => {
        if (payload.new && window.db) {
          const p = payload.new;
          const patientObj = {
            patientId: p.patient_id,
            name: p.name,
            sex: p.sex,
            birthYear: p.birth_year,
            age: p.age,
            pmh: p.pmh,
            drugAllergy: p.drug_allergy,
            currentMeds: p.current_meds,
            doctorNote: p.doctor_note,
            phone: p.phone,
            address: p.address,
            updatedAt: p.updated_at,
            type: "patient",
            synced: 1
          };
          const tx = db.transaction(["patients"], "readwrite");
          tx.objectStore("patients").put(patientObj);
          tx.oncomplete = () => {
            updatePatientCache();
            if (document.getElementById('pId').value === p.patient_id) {
              const pBadge = document.getElementById('pSaveStatus');
              if (!pBadge || !pBadge.innerText.includes('Unsaved')) {
                updatePatientStatus('synced', '☁️ Synced');
              }
            }
          };
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, payload => {
        if (payload.new && window.db) {
          const a = payload.new;
          const apptObj = sbRowToLocalAppt(a);
          const tx = db.transaction(["appointments"], "readwrite");
          tx.objectStore("appointments").put(apptObj);
          tx.oncomplete = () => {
            updateTodayAppointmentCount();
            renderTodayQueueUI();
            if (document.getElementById('aId').value === a.appointment_id) {
              const aBadge = document.getElementById('aSaveStatus');
              if (!aBadge || !aBadge.innerText.includes('Unsaved')) {
                updateApptStatus('synced', '☁️ Synced');
              }
            }
          };
        }
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'clinic_settings' }, payload => {
        if (payload.new) {
          applyIncomingSetting(payload.new.setting_key, payload.new.setting_val);
        }
      })
      .subscribe();
  }

  // Helper to apply incoming settings to localStorage and in-memory caches
  function applyIncomingSetting(key, val) {
    if (!key || val === undefined || val === null) return;

    if (key === 'clinic_logo') {
      if (val) localStorage.setItem('floca_clinic_logo', val);
      injectPrintBranding();
    } else if (key === 'clinic_profile') {
      localStorage.setItem('floca_clinic_profile', JSON.stringify(val));
      CLINIC_PROFILE = Object.assign({}, DEFAULT_CLINIC_PROFILE, val);
      updateAppHeaderAndTitle();
    } else if (key === 'quick_pick_drugs') {
      localStorage.setItem('floca_quick_pick_drugs', JSON.stringify(val));
      GLOBAL_QUICK_PICK_DRUGS = val;
      renderQuickPickUI();
    } else if (key === 'drug_rules') {
      localStorage.setItem('floca_drug_rules', JSON.stringify(val));
      ALLERGY_GROUPS = val;
    } else if (key === 'interaction_rules') {
      localStorage.setItem('floca_interaction_rules', JSON.stringify(val));
      INTERACTION_RULES = val;
    } else if (key === 'lab_catalog') {
      localStorage.setItem('floca_lab_catalog', JSON.stringify(val));
      GLOBAL_LAB_CATALOG = val;
      renderLabBillingList();
    } else if (key === 'imaging_catalog') {
      localStorage.setItem('floca_imaging_catalog', JSON.stringify(val));
      GLOBAL_IMG_CATALOG = val;
    } else if (key === 'rapid_catalog') {
      localStorage.setItem('floca_rapid_catalog', JSON.stringify(val));
      GLOBAL_RAPID_CATALOG = val;
    } else if (key === 'vaccine_protocols') {
      localStorage.setItem('floca_vaccine_protocols', JSON.stringify(val));
      populateVaccineDropdown();
    } else if (key === 'fee_catalog') {
      localStorage.setItem('floca_fee_catalog', JSON.stringify(val));
      GLOBAL_FEE_CATALOG = val;
      renderFeeCalculatorUI();
    } else if (key === 'fee_settings') {
      FEE_SETTINGS = Object.assign({}, FEE_SETTINGS, val);
      localStorage.setItem('floca_fee_settings', JSON.stringify(FEE_SETTINGS));
      const aBadge = document.getElementById('aSaveStatus');
      if (!aBadge || aBadge.innerText.includes('Unsaved')) {
        currentServiceCharge = FEE_SETTINGS.serviceCharge;
        currentHomeVisitCharge = FEE_SETTINGS.homeVisitCharge;
        currentDoctorFee = FEE_SETTINGS.doctorFee;
        currentHomeVisitDoctorFee = FEE_SETTINGS.homeVisitDoctorFee !== undefined ? FEE_SETTINGS.homeVisitDoctorFee : 15000;
        currentLabServiceFee = FEE_SETTINGS.labServiceFee !== undefined ? FEE_SETTINGS.labServiceFee : 0;
        currentLabServiceClinic = FEE_SETTINGS.labServiceClinic !== undefined ? FEE_SETTINGS.labServiceClinic : 0;
      }
      renderFeeCalculatorUI();
      renderSelectedLabSummary();
    } else if (key === 'injection_catalog') {
      localStorage.setItem('floca_injection_catalog', JSON.stringify(val));
      GLOBAL_INJECTION_CATALOG = val;
      renderFeeCalculatorUI();
    }

    const settingsModal = document.getElementById('settingsModal');
    if (settingsModal && settingsModal.style.display === 'flex') {
      renderSettingsUI();
    }
  }

  async function pushPatientToSupabase(patient) {
    if (!supabaseClient) return;
    try {
      const payload = {
        patient_id: patient.patientId,
        name: patient.name,
        sex: patient.sex,
        birth_year: patient.birthYear,
        age: patient.age,
        pmh: patient.pmh,
        drug_allergy: patient.drugAllergy,
        current_meds: patient.currentMeds,
        doctor_note: patient.doctorNote,
        phone: patient.phone,
        address: patient.address,
        updated_at: patient.updatedAt
      };
      const { error } = await supabaseClient.from('patients').upsert(payload);
      if (!error && window.db) {
        patient.synced = 1;
        const tx = window.db.transaction(["patients"], "readwrite");
        tx.objectStore("patients").put(patient);
        updatePatientStatus('synced', '☁️ Synced');
      }
    } catch(err) {
      console.warn("Supabase patient push failed (saved locally offline):", err);
    }
  }

  async function pushApptToSupabase(appt) {
    if (!supabaseClient) return;
    try {
      const payload = localApptToSbPayload(appt);
      const { error } = await supabaseClient.from('appointments').upsert(payload);
      if (!error && window.db) {
        appt.synced = 1;
        const tx = window.db.transaction(["appointments"], "readwrite");
        tx.objectStore("appointments").put(appt);
        updateApptStatus('synced', '☁️ Synced');
      }
    } catch(err) {
      console.warn("Supabase visit push failed (saved locally offline):", err);
    }
  }

// ===========================================================================
  // OUTBOUND AUTO-SYNC ENGINE (PUSHES OFFLINE RECORDS TO SUPABASE)
  // ===========================================================================
  let isSyncingToSupabase = false;

  async function pushPendingToSupabase() {
    if (!supabaseClient || !db || isSyncingToSupabase || !navigator.onLine) return;
    isSyncingToSupabase = true;

    try {
      // 1. Scan for unsynced patients
      const txP = db.transaction(["patients"], "readonly");
      const unsyncedPatients = await new Promise((resolve) => {
        const req = txP.objectStore("patients").getAll();
        req.onsuccess = () => resolve((req.result || []).filter(p => p.synced === 0));
        req.onerror = () => resolve([]);
      });

      const uploadNow = Date.now();
      for (const p of unsyncedPatients) {
        const payload = {
          patient_id: p.patientId,
          name: p.name,
          sex: p.sex,
          birth_year: p.birthYear,
          age: p.age,
          pmh: p.pmh,
          drug_allergy: p.drugAllergy,
          current_meds: p.currentMeds,
          doctor_note: p.doctorNote,
          phone: p.phone,
          address: p.address,
          updated_at: uploadNow // Refresh timestamp so downstream devices pick it up
        };
        const { error } = await supabaseClient.from('patients').upsert(payload);
        if (!error) {
          p.synced = 1;
          p.updatedAt = uploadNow;
          const writeTx = db.transaction(["patients"], "readwrite");
          writeTx.objectStore("patients").put(p);
        }
      }

      // 2. Scan for unsynced appointments
      const txA = db.transaction(["appointments"], "readonly");
      const unsyncedAppts = await new Promise((resolve) => {
        const req = txA.objectStore("appointments").getAll();
        req.onsuccess = () => resolve((req.result || []).filter(a => a.synced === 0));
        req.onerror = () => resolve([]);
      });

      for (const a of unsyncedAppts) {
        const payload = localApptToSbPayload(a, uploadNow);
        const { error } = await supabaseClient.from('appointments').upsert(payload);
        if (!error) {
          a.synced = 1;
          a.updatedAt = uploadNow;
          const writeTx = db.transaction(["appointments"], "readwrite");
          writeTx.objectStore("appointments").put(a);
        }
      }

      if (unsyncedPatients.length > 0 || unsyncedAppts.length > 0) {
        console.log(`⚡ Auto-synced ${unsyncedPatients.length} patient(s) and ${unsyncedAppts.length} visit(s) to Supabase.`);
      }
    } catch (err) {
      console.warn("Outbound auto-sync to Supabase paused:", err);
    } finally {
      isSyncingToSupabase = false;
    }
  }

  // PAGINATED DELTA SYNC ENGINE (NO 1,000 ROW CEILING)
  // PAGINATED DELTA SYNC ENGINE (WITH EMPTY-DB RESILIENCE)
  let isPullingDeltas = false;

  async function pullSupabaseDeltas(userInitiated = false) {
    if (isPullingDeltas) return;
    isPullingDeltas = true;

    try {
      if (!db) {
        let retries = 0;
        while (!db && retries < 15) {
          await new Promise(r => setTimeout(r, 200));
          retries++;
        }
      }
      if (!supabaseClient || !db) return;

      // Always push offline edits first so the pull cannot overwrite them
      await pushPendingToSupabase();

      const localPatientCount = await new Promise((resolve) => {
        try {
          const tx = db.transaction(["patients"], "readonly");
          const countReq = tx.objectStore("patients").count();
          countReq.onsuccess = () => resolve(countReq.result || 0);
          countReq.onerror = () => resolve(0);
        } catch (e) {
          resolve(0);
        }
      });

      let lastSync = parseInt(localStorage.getItem('floca_last_sb_sync') || '0', 10);
      if (localPatientCount === 0) {
        console.log("Local desktop database is empty. Forcing full sync from scratch (lastSync = 0)...");
        lastSync = 0;
      }

      const nowMs = Date.now();
      const PAGE_SIZE = 1000;
      const OVERLAP_MS = 60 * 1000; // 60s buffer for minor device clock skew
      let maxSeenUpdatedAt = lastSync;

      async function fetchAllRows(tableName) {
        let results = [];
        let from = 0;
        let more = true;
        while (more) {
          const { data, error } = await supabaseClient
            .from(tableName)
            .select('*')
            .gt('updated_at', lastSync)
            .order('updated_at', { ascending: true })
            .range(from, from + PAGE_SIZE - 1);
          if (error) throw error;
          if (data && data.length > 0) {
            results = results.concat(data);
            if (data.length < PAGE_SIZE) more = false;
            else from += PAGE_SIZE;
          } else {
            more = false;
          }
        }
        return results;
      }

      // 1. Pull Paginated Patients
      const pData = await fetchAllRows('patients');
      if (pData.length > 0) {
        const txP = db.transaction(["patients"], "readwrite");
        const pStore = txP.objectStore("patients");
        pData.forEach(p => {
          if (p.updated_at && p.updated_at > maxSeenUpdatedAt) maxSeenUpdatedAt = p.updated_at;
          const bYear = parseInt(p.birth_year, 10);
          const currentYear = new Date().getFullYear();
          let calcAge = p.age || "";
          if (bYear && bYear > 1900 && bYear <= currentYear) {
            calcAge = (currentYear - bYear).toString();
          }

          pStore.put({
            patientId: p.patient_id,
            name: p.name,
            sex: p.sex,
            birthYear: p.birth_year,
            age: calcAge,
            pmh: p.pmh,
            drugAllergy: p.drug_allergy,
            currentMeds: p.current_meds,
            doctorNote: p.doctor_note,
            phone: p.phone,
            address: p.address,
            updatedAt: p.updated_at,
            type: "patient",
            synced: 1
          });
        });
        await new Promise(r => txP.oncomplete = r);
        updatePatientCache();
      }

      // 2. Pull Paginated Appointments
      const aData = await fetchAllRows('appointments');

      if (aData.length > 0) {
        const txA = db.transaction(["appointments"], "readwrite");
        const aStore = txA.objectStore("appointments");
        aData.forEach(a => {
          if (a.updated_at && a.updated_at > maxSeenUpdatedAt) maxSeenUpdatedAt = a.updated_at;
          aStore.put(sbRowToLocalAppt(a));
        });

        await new Promise(r => txA.oncomplete = r);
        updateTodayAppointmentCount();
        renderTodayQueueUI();
      }

      // 3. Pull Settings & Catalogs
      const { data: sData, error: sErr } = await supabaseClient
        .from('clinic_settings')
        .select('*')
        .gt('updated_at', lastSync);

      if (!sErr && sData && sData.length > 0) {
        sData.forEach(s => {
          if (s.updated_at && s.updated_at > maxSeenUpdatedAt) maxSeenUpdatedAt = s.updated_at;
          applyIncomingSetting(s.setting_key, s.setting_val);
        });
      }

      const watermark = maxSeenUpdatedAt > lastSync
        ? Math.max(0, maxSeenUpdatedAt - OVERLAP_MS)
        : Math.max(0, nowMs - OVERLAP_MS);
      localStorage.setItem('floca_last_sb_sync', watermark.toString());

      if (userInitiated) {
        alert(`⚡ Deltabase Sync Complete!\n• New/Updated Patients: ${pData.length}\n• New/Updated Visits: ${aData.length}\n• Updated Settings/Catalogs: ${sData ? sData.length : 0}`);
      }
    } catch(err) {
      console.error("Delta pull failed:", err);
      if (userInitiated) alert(`❌ Sync Error: ${err.message || err.toString()}`);
    } finally {
      isPullingDeltas = false;
    }
  }

  async function uploadWholeDatabaseToSupabase() {
    if (!supabaseClient) return alert("Please configure and save your Deltabase Project URL and API Key first.");
    if (!db) return alert("Database is not ready yet.");

    const txP = db.transaction(["patients"], "readonly");
    const allPatients = await new Promise(r => txP.objectStore("patients").getAll().onsuccess = e => r(e.target.result || []));

    const txA = db.transaction(["appointments"], "readonly");
    const allAppts = await new Promise(r => txA.objectStore("appointments").getAll().onsuccess = e => r(e.target.result || []));

    const confirmUpload = confirm(
  `🚀 MIGRATE DATABASE TO DELTABASE\n\n` +
  `Found in Local Storage:\n` +
  `• ${allPatients.length} Patient Profile(s)\n` +
  `• ${allAppts.length} Appointment Record(s)\n\n` +
  `Upload all records to Deltabase now?`
);
    if (!confirmUpload) return;

    const statusEl = document.getElementById('statusMsg');
    try {
      statusEl.innerText = "Migrating patients to Deltabase...";
      const nowMs = Date.now();

      // Helper to guarantee BIGINT millisecond epoch numbers
      const toEpochMs = (val) => {
        if (!val) return nowMs;
        if (typeof val === 'number') return Math.floor(val);
        const parsedNum = Number(val);
        if (!isNaN(parsedNum) && parsedNum > 10000000000) return Math.floor(parsedNum);
        const parsedDate = new Date(val).getTime();
        return !isNaN(parsedDate) ? parsedDate : nowMs;
      };

      const chunkArray = (arr, size) => {
        const res = [];
        for (let i = 0; i < arr.length; i += size) res.push(arr.slice(i, i + size));
        return res;
      };

      // 1. Map existing patient IDs to detect and patch orphan visits
      const patientIdSet = new Set(allPatients.map(p => String(p.patientId).trim()));
      const orphanPatientsToAdd = [];

      allAppts.forEach(a => {
        const targetPid = String(a.patientId || "").trim();
        if (targetPid && !patientIdSet.has(targetPid)) {
          patientIdSet.add(targetPid);
          orphanPatientsToAdd.push({
            patient_id: targetPid,
            name: a.patientName || "Unknown Patient (Orphan Restored)",
            sex: a.sex || "Male",
            birth_year: "",
            age: "",
            pmh: "NR",
            drug_allergy: "NKDA",
            current_meds: "NR",
            doctor_note: "Auto-restored stub during database migration",
            phone: "",
            address: "",
            updated_at: toEpochMs(a.updatedAt)
          });
        }
      });

      // Format known patients
      const formattedPatients = allPatients.map(p => ({
        patient_id: String(p.patientId).trim(),
        name: p.name || "Unknown",
        sex: p.sex || "Male",
        birth_year: p.birthYear || "",
        age: p.age || "",
        pmh: p.pmh || "NR",
        drug_allergy: p.drugAllergy || "NKDA",
        current_meds: p.currentMeds || "NR",
        doctor_note: p.doctorNote || "NR",
        phone: p.phone || "",
        address: p.address || "",
        updated_at: toEpochMs(p.updatedAt)
      }));

      const totalPatientsToUpload = formattedPatients.concat(orphanPatientsToAdd);

      // Upload Patients in chunks of 100
      for (const chunk of chunkArray(totalPatientsToUpload, 100)) {
        const { error } = await supabaseClient.from('patients').upsert(chunk);
        if (error) throw error;
      }

      // 2. Format and Upload Appointments
      statusEl.innerText = "Migrating appointments to Deltabase...";
      const formattedAppts = allAppts
        .filter(a => a.appointmentId && a.patientId)
        .map(a => localApptToSbPayload(a, toEpochMs(a.updatedAt)));

      for (const chunk of chunkArray(formattedAppts, 100)) {
        const { error } = await supabaseClient.from('appointments').upsert(chunk);
        if (error) throw error;
      }

      // 3. Upload Clinic Presets & Catalogs
      statusEl.innerText = "Migrating clinic presets to Deltabase...";
      const settingsBatch = [
        { setting_key: 'clinic_profile', setting_val: CLINIC_PROFILE, updated_at: nowMs },
        { setting_key: 'quick_pick_drugs', setting_val: GLOBAL_QUICK_PICK_DRUGS, updated_at: nowMs },
        { setting_key: 'drug_rules', setting_val: ALLERGY_GROUPS, updated_at: nowMs },
        { setting_key: 'interaction_rules', setting_val: INTERACTION_RULES, updated_at: nowMs },
        { setting_key: 'lab_catalog', setting_val: GLOBAL_LAB_CATALOG, updated_at: nowMs },
        { setting_key: 'imaging_catalog', setting_val: GLOBAL_IMG_CATALOG, updated_at: nowMs },
        { setting_key: 'rapid_catalog', setting_val: GLOBAL_RAPID_CATALOG, updated_at: nowMs },
        { setting_key: 'fee_catalog', setting_val: GLOBAL_FEE_CATALOG, updated_at: nowMs },
        { setting_key: 'fee_settings', setting_val: FEE_SETTINGS, updated_at: nowMs },
        { setting_key: 'injection_catalog', setting_val: GLOBAL_INJECTION_CATALOG, updated_at: nowMs },
        { setting_key: 'vaccine_protocols', setting_val: JSON.parse(localStorage.getItem('floca_vaccine_protocols') || '{}'), updated_at: nowMs }
      ];

      const savedLogo = localStorage.getItem('floca_clinic_logo');
      if (savedLogo) {
        settingsBatch.push({ setting_key: 'clinic_logo', setting_val: savedLogo, updated_at: nowMs });
      }

      await supabaseClient.from('clinic_settings').upsert(settingsBatch);

      localStorage.setItem('floca_last_sb_sync', nowMs.toString());
      statusEl.innerText = "Deltabase full database migration complete.";
      alert(`🎉 Migration Successful!\n\nUploaded:\n• ${totalPatientsToUpload.length} Patients\n• ${formattedAppts.length} Appointments\n• Clinic Presets & Catalogs`);
    } catch(err) {
      console.error("Migration error:", err);
      statusEl.innerText = "Deltabase migration failed.";
      alert(`❌ Migration Failed: ${err.message || err.toString()}`);
    }
  }

  function savePatientRecord() {
    const pId = document.getElementById('pId').value.trim();
    const pName = document.getElementById('pName').value.trim();
    const pAgeVal = parseInt(document.getElementById('pAge').value.trim(), 10);
const nowMs = Date.now();

    if (!/^(P\d{6}|P-\d{6}-\d{6})$/.test(pId)) {
      return alert("Invalid Patient ID format!\nMust be a valid legacy ID (e.g. P000001) or Time ID (e.g. P-260805-001530).");
    }
    if (!pName) return alert("Missing Field: Patient Name is required.");
    if (isNaN(pAgeVal) || pAgeVal < 0) return alert("Missing/Invalid Field: Patient Age is required.");

    const currentYear = new Date().getFullYear();
    const calculatedBirthYear = currentYear - pAgeVal;

    const patient = {
      patientId: pId,
      name: pName,
      sex: document.getElementById('pSex').value,
      age: pAgeVal.toString(),
      birthYear: calculatedBirthYear.toString(),
      phone: document.getElementById('pPhone').value.trim(),
      address: document.getElementById('pAddress').value.trim(),
      pmh: document.getElementById('pPmh').value,
      drugAllergy: document.getElementById('pAllergy').value,
      currentMeds: document.getElementById('pCurrentMeds').value,
      doctorNote: document.getElementById('pDocNote').value,
      type: "patient",
updatedAt: nowMs,
      synced: 0
    };

    const tx = db.transaction(["patients"], "readwrite");
    tx.objectStore("patients").put(patient);
    tx.oncomplete = () => {
      isNewPatientMode = false;
      window.dismissDuplicateWarning();
      updatePatientStatus('local', '🟢 Saved Locally');
      updatePatientCache();
pushPatientToSupabase(patient);
    };
  }

  function saveAppointmentRecord() {
    const aId = document.getElementById('aId').value.trim();
    const pId = document.getElementById('pId').value.trim();
    const aCc = document.getElementById('aCc').value.trim();
const nowMs = Date.now();

    if (!/^(P\d{6}|P-\d{6}-\d{6})$/.test(pId)) {
      return alert("Invalid Patient ID format! (e.g. P000001 or P-260805-001530)");
    }
    if (!/^(A\d{6}|A-\d{6}-\d{6})$/.test(aId)) {
      return alert("Invalid Appointment ID format! (e.g. A000001 or A-260805-001530)");
    }
    if (!aCc) return alert("Missing Field: Chief Complaint is required.");

    if (!db) return alert("Database not ready yet.");

    const txCheck = db.transaction(["patients"], "readonly");
    const pReq = txCheck.objectStore("patients").get(pId);

    pReq.onsuccess = function(e) {
      const existingPatient = e.target.result;

      if (!existingPatient) {
        return alert(
          `⚠️ Cannot Save Visit!\n\n` +
          `Patient ID (${pId}) does not exist in your local database.\n` +
          `Please click "💾 Save Profile" first to create the patient record before saving this visit.`
        );
      }

      // 1. If diagnosis is empty, copy chief complaint and reflect it in the UI field
      let resolvedDiag = document.getElementById('aDiag').value.trim();
      if (!resolvedDiag) {
        resolvedDiag = aCc;
        document.getElementById('aDiag').value = resolvedDiag;
      }

      // 2. Default to 'NR' if left completely empty or blank
      const resolvedInv = document.getElementById('aInv').value.trim() || 'NR';
      const resolvedFollowUp = document.getElementById('aFollowUp').value.trim() || 'PRN';
      const resolvedDocNote = document.getElementById('aDocNote').value.trim() || 'NR';

      // Keep input UI visually updated to 'NR'
      document.getElementById('aInv').value = resolvedInv;
      document.getElementById('aFollowUp').value = resolvedFollowUp;
      document.getElementById('aDocNote').value = resolvedDocNote;

      const appt = {
        appointmentId: aId,
        patientId: pId,
        date: document.getElementById('aDate').value || formatDateOnly(new Date()),
        chiefComplaint: aCc,
        history: document.getElementById('aHistory').value,
        bp: document.getElementById('aBp').value,
        pr: document.getElementById('aPr').value,
        spo2: document.getElementById('aSpo2').value,
        examinations: document.getElementById('aExam').value,
        investigations: resolvedInv,
        diagnosis: resolvedDiag,
        treatments: document.getElementById('aTreatments').value,
        followUp: resolvedFollowUp,
        doctorNote: resolvedDocNote,
        isHomeVisit: !!currentIsHomeVisit,
        serviceCharge: Number(currentServiceCharge) || 0,
        homeVisitCharge: Number(currentHomeVisitCharge) || 0,
        doctorFee: currentIsHomeVisit
          ? (Number(currentHomeVisitDoctorFee) || 0)
          : (Number(currentDoctorFee) || 0),
        doctorFoc: !!currentDoctorFoc,
        feeItems: currentApptFees.map(f => ({ ...f })),
        labServiceFee: currentApptLabs.length > 0 ? (Number(currentLabServiceFee) || 0) : 0,
        labServiceClinic: currentApptLabs.length > 0 ? Math.min(Number(currentLabServiceFee) || 0, Number(currentLabServiceClinic) || 0) : 0,
        labItems: currentApptLabs.map(l => ({ ...l })),
        labTotal: getVisitFeeTotals().labTotal,
        feeTotal: getVisitFeeTotals().grandTotal,
        clinicTotal: getVisitFeeTotals().clinicTotal,
        doctorTotal: getVisitFeeTotals().doctorTotal,
        type: "appointment",
updatedAt: nowMs,
        synced: 0
      };

      const txSave = db.transaction(["appointments"], "readwrite");
      txSave.objectStore("appointments").put(appt);
      txSave.oncomplete = () => {
        updateApptStatus('local', '🟢 Saved Locally');
        loadPatientAppointments(pId);
        updateTodayAppointmentCount();
renderTodayQueueUI();
pushApptToSupabase(appt);
      };
    };

    pReq.onerror = function() {
      alert("Error checking patient database records.");
    };
  }

  let searchTimeout;
  function searchPatients() {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(executeSearch, 250);
  }

  function executeSearch() {
    const rawQuery = document.getElementById('searchInput').value.toLowerCase().trim();
    const tbody = document.getElementById('searchResults');

    if (!rawQuery) {
      tbody.innerHTML = "<tr><td colspan='9'>Start typing to search records...</td></tr>";
      return;
    }

    if (!db) return;
    const tokens = rawQuery.split(/\s+/).filter(Boolean);

    const tx = db.transaction(["patients"], "readonly");
    tx.objectStore("patients").getAll().onsuccess = function(e) {
      const allPatients = e.target.result || [];

      const results = allPatients.filter(p => {
        if (!p.name || p.name.startsWith("[MERGED")) return false;

        const freshAge = getFreshAge(p);
        const prefix = getMyanmarPrefix(freshAge, p.sex);
        const fullName = p.name ? `${prefix}${p.name}` : '';

        const combinedFields = [
          p.patientId || '', fullName, p.name || '', p.sex || '',
          freshAge, p.phone || '', p.address || '', p.birthYear || '', p.pmh || '',
          p.drugAllergy || '', p.currentMeds || '', p.doctorNote || ''
        ].join(' ').toLowerCase();

        return tokens.every(token => combinedFields.includes(token));
      });

      results.sort((a, b) => {
        const ageA = parseInt(getFreshAge(a), 10) || 0;
        const ageB = parseInt(getFreshAge(b), 10) || 0;
        if (ageA !== ageB) {
          return ageA - ageB;
        }
        return (a.name || '').localeCompare(b.name || '');
      });

      if (results.length === 0) {
        tbody.innerHTML = "<tr><td colspan='9'>No matching patients found.</td></tr>";
        return;
      }

      tbody.innerHTML = results.map(p => {
        const freshAge = getFreshAge(p);
        const prefix = getMyanmarPrefix(freshAge, p.sex);
        const fullName = p.name ? `${prefix}${p.name}` : 'Unknown';

        return `<tr class="clickable" onclick="viewPatientTimeline('${p.patientId}')">
          <td><b>${fullName}</b></td>
          <td>${p.sex || ''}</td>
          <td>${freshAge}</td>
          <td>${p.phone || '-'}</td>
          <td>${p.address || '-'}</td>
          <td>${p.pmh || ''}</td>
          <td><b style="color: #c00;">${p.drugAllergy || ''}</b></td>
          <td>${p.currentMeds || ''}</td>
          ${window.IS_RECEPTION_VIEW ? '' : `<td>${p.doctorNote || ''}</td>`}
        </tr>`;
      }).join('');
    };
  }

  let apptSearchTimeout;
  function searchAppointments() {
    clearTimeout(apptSearchTimeout);
    apptSearchTimeout = setTimeout(executeApptSearch, 250);
  }

  function executeApptSearch() {
    const rawQuery = document.getElementById('apptSearchInput').value.toLowerCase().trim();
    const tbody = document.getElementById('apptSearchResults');

    if (!rawQuery) {
      tbody.innerHTML = "<tr><td colspan='6'>Start typing to search appointments...</td></tr>";
      return;
    }

    if (!db) return;
    const tokens = rawQuery.split(/\s+/).filter(Boolean);

    const txA = db.transaction(["appointments"], "readonly");
    txA.objectStore("appointments").getAll().onsuccess = function(e) {
      const allAppts = e.target.result || [];
      
      const results = allAppts.filter(a => {
        const pInfo = globalPatientMapCache[a.patientId] || {};
        const prefix = getMyanmarPrefix(pInfo.age, pInfo.sex);
        const fullName = pInfo.name ? `${prefix}${pInfo.name}` : '';

        const combinedFields = [
          a.appointmentId || '', a.patientId || '', fullName,
          formatDateOnly(a.date), a.chiefComplaint || '',
          a.history || '', a.diagnosis || '', a.treatments || '', a.doctorNote || ''
        ].join(' ').toLowerCase();

        return tokens.every(token => combinedFields.includes(token));
      });

      results.sort((a, b) => {
        const parseSafeDate = (dateStr) => {
          if (!dateStr) return 0;
          const parts = String(dateStr).split('/');
          if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const year = parseInt(parts[2], 10);
            return new Date(year, month, day).getTime() || 0;
          }
          return new Date(dateStr).getTime() || 0;
        };

        const dateA = parseSafeDate(a.date);
        const dateB = parseSafeDate(b.date);

        if (dateA !== dateB) {
          return dateB - dateA;
        }
        return String(b.appointmentId).localeCompare(String(a.appointmentId));
      });

      if (results.length === 0) {
        tbody.innerHTML = "<tr><td colspan='6'>No matching appointments found.</td></tr>";
        return;
      }

      tbody.innerHTML = results.map(a => {
        const pInfo = globalPatientMapCache[a.patientId] || {};
        const prefix = getMyanmarPrefix(pInfo.age, pInfo.sex);
        const fullName = pInfo.name ? `${prefix}${pInfo.name}` : 'Unknown Patient';

        return `<tr class="clickable" onclick="selectApptFromSearch('${a.patientId}', '${a.appointmentId}')">
          <td>${formatDateOnly(a.date)}</td>
          <td><b>${fullName}</b></td>
          <td>${a.chiefComplaint || ''}</td>
          <td><b style="color:#008055;">${a.diagnosis || ''}</b></td>
          <td>${a.treatments || ''}</td>
          ${window.IS_RECEPTION_VIEW ? '' : `<td>${a.doctorNote || ''}</td>`}
        </tr>`;
      }).join('');
    };
  }

  function selectApptFromSearch(pId, aId) {
    if (!pId) return;
    if (!confirmDiscardUnsaved()) return;

    isNewPatientMode = false;
    resetGeminiAuditUI();

    window.dismissDuplicateWarning();
    const txP = db.transaction(["patients"], "readonly");
    txP.objectStore("patients").get(pId).onsuccess = function(e) {
      const p = e.target.result;
      if (p) {
        document.getElementById('pId').value = p.patientId || '';
        document.getElementById('pName').value = p.name || '';
        document.getElementById('pSex').value = p.sex || '';
        document.getElementById('pAge').value = getFreshAge(p);
        document.getElementById('pPhone').value = p.phone || '';
        document.getElementById('pAddress').value = p.address || '';
        document.getElementById('pPmh').value = p.pmh || '';
        document.getElementById('pAllergy').value = p.drugAllergy || '';
        document.getElementById('pCurrentMeds').value = p.currentMeds || '';
        document.getElementById('pDocNote').value = p.doctorNote || '';
        
        if (typeof runSafetyChecks === 'function' && !window.IS_RECEPTION_VIEW) runSafetyChecks();
        updatePatientStatus(p.synced ? 'synced' : 'local', p.synced ? '☁️ Synced' : '🟢 Saved');
        if (typeof updateReceptionPatientUI === 'function') updateReceptionPatientUI();
      }
    };

    loadPatientAppointments(pId, aId);
    if (window.IS_MOBILE_VIEW) toggleMobileEntrySub('visit');

    switchTab('entryTab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function viewPatientTimeline(pId) {
    if (!confirmDiscardUnsaved()) return;

    isNewPatientMode = false;
    resetGeminiAuditUI();

    window.dismissDuplicateWarning();
    const txP = db.transaction(["patients"], "readonly");
    txP.objectStore("patients").get(pId).onsuccess = function(e) {
      const p = e.target.result;
      if (p) {
        document.getElementById('pId').value = p.patientId || '';
        document.getElementById('pName').value = p.name || '';
        document.getElementById('pSex').value = p.sex || '';
        document.getElementById('pAge').value = getFreshAge(p);
        document.getElementById('pPhone').value = p.phone || '';
        document.getElementById('pAddress').value = p.address || '';
        document.getElementById('pPmh').value = p.pmh || '';
        document.getElementById('pAllergy').value = p.drugAllergy || '';
        document.getElementById('pCurrentMeds').value = p.currentMeds || '';
        document.getElementById('pDocNote').value = p.doctorNote || '';
        
        if (typeof runSafetyChecks === 'function' && !window.IS_RECEPTION_VIEW) runSafetyChecks();
        updatePatientStatus(p.synced ? 'synced' : 'local', p.synced ? '☁️ Synced' : '🟢 Saved');
        if (typeof updateReceptionPatientUI === 'function') updateReceptionPatientUI();
      }
    };

    loadPatientAppointments(pId);
    switchTab('entryTab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function formatDateOnly(rawDate) {
    if (!rawDate) return '';
    const strDate = String(rawDate).trim();
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(strDate)) return strDate;

    const d = new Date(rawDate);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    }
    return strDate.split(' 00:00:00')[0];
  }

  function parseDDMMYYYY(dateStr) {
    if (!dateStr) return new Date();
    var parts = dateStr.trim().split('/');
    if (parts.length === 3) {
      return new Date(parseInt(parts[2], 10), parseInt(parts[1], 10) - 1, parseInt(parts[0], 10));
    }
    return new Date();
  }

  function addDaysToDate(baseDate, numDays) {
    var target = new Date(baseDate);
    target.setDate(target.getDate() + numDays);
    return formatDateOnly(target);
  }

  function loadPatientAppointments(pId, selectedApptId = null) {
    const txA = db.transaction(["appointments"], "readonly");
    const index = txA.objectStore("appointments").index("patientId");
    
    index.getAll(pId).onsuccess = function(e) {
      const appts = e.target.result;
      const tbody = document.getElementById('appointmentTimeline');
      tbody.innerHTML = "";

      if (!appts || appts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10">No past appointments recorded for this patient.</td></tr>';
        forceNewAppointmentId();
        return;
      }

      const parseSafeDate = (dateStr) => {
        if (!dateStr) return 0;
        const parts = String(dateStr).split('/');
        if (parts.length === 3) {
          const day = parseInt(parts[0], 10);
          const month = parseInt(parts[1], 10) - 1;
          const year = parseInt(parts[2], 10);
          return new Date(year, month, day).getTime() || 0;
        }
        return new Date(dateStr).getTime() || 0;
      };

      appts.sort((a, b) => {
        const dateA = parseSafeDate(a.date);
        const dateB = parseSafeDate(b.date);
        if (dateA !== dateB) {
          return dateB - dateA;
        }
        return String(b.appointmentId).localeCompare(String(a.appointmentId));
      });

      appts.forEach((a, idx) => {
        const cleanDate = formatDateOnly(a.date);
        const vitalsArr = [];
        if (a.bp) vitalsArr.push(`BP: ${a.bp}`);
        if (a.pr) vitalsArr.push(`PR: ${a.pr}`);
        if (a.spo2) vitalsArr.push(`SpO2: ${a.spo2}%`);
        const vitalsStr = vitalsArr.length > 0 ? vitalsArr.join(' | ') : '-';

        tbody.innerHTML += `<tr class="clickable" onclick="editAppointment('${a.appointmentId}')">
          <td><b>${idx + 1}</b></td>
          <td><b>${a.appointmentId || ''}</b></td>
          <td>${cleanDate}</td>
          <td>${a.chiefComplaint || ''}</td>
          <td>${a.history || ''}</td>
          <td>${vitalsStr}</td>
          <td>${a.investigations || ''}</td>
          <td>${a.diagnosis || ''}</td>
          <td>${a.treatments || ''}</td>
          ${window.IS_RECEPTION_VIEW ? '' : `<td>${a.doctorNote || ''}</td>`}
        </tr>`;
      });

      const targetId = selectedApptId || (appts[0] && appts[0].appointmentId);
      if (targetId) {
        editAppointment(targetId, true);
      }
    };
  }

  function editAppointment(aId, skipGuard = false) {
    if (!skipGuard && !confirmDiscardUnsaved()) return;

    const txA = db.transaction(["appointments"], "readonly");
    txA.objectStore("appointments").get(aId).onsuccess = function(e) {
      const a = e.target.result;
      if (a) {
        document.getElementById('aId').value = a.appointmentId || '';
        document.getElementById('aDate').value = formatDateOnly(a.date) || formatDateOnly(new Date());
        document.getElementById('aCc').value = a.chiefComplaint || '';
        document.getElementById('aHistory').value = a.history || '';
        document.getElementById('aBp').value = a.bp || '';
        document.getElementById('aPr').value = a.pr || '';
        document.getElementById('aSpo2').value = a.spo2 || '';
        document.getElementById('aExam').value = a.examinations || '';
        document.getElementById('aInv').value = a.investigations || '';
        document.getElementById('aDiag').value = a.diagnosis || '';
        document.getElementById('aTreatments').value = a.treatments || '';
        document.getElementById('aFollowUp').value = a.followUp || '';
        document.getElementById('aDocNote').value = a.doctorNote || '';
        currentApptFees = Array.isArray(a.feeItems) ? a.feeItems.map(f => ({ ...f })) : [];
        currentApptLabs = Array.isArray(a.labItems) ? a.labItems.map(l => ({ ...l })) : [];
        currentDoctorFoc = !!a.doctorFoc;
        currentIsHomeVisit = !!a.isHomeVisit;
        currentServiceCharge = Number(a.serviceCharge) > 0 ? Number(a.serviceCharge) : FEE_SETTINGS.serviceCharge;
        currentHomeVisitCharge = Number(a.homeVisitCharge) > 0 ? Number(a.homeVisitCharge) : FEE_SETTINGS.homeVisitCharge;
        currentDoctorFee = !a.isHomeVisit && Number(a.doctorFee) > 0 ? Number(a.doctorFee) : FEE_SETTINGS.doctorFee;
        currentHomeVisitDoctorFee = a.isHomeVisit && Number(a.doctorFee) > 0 ? Number(a.doctorFee) : (Number(FEE_SETTINGS.homeVisitDoctorFee) || 15000);
        currentLabServiceFee = Number(a.labServiceFee) > 0 ? Number(a.labServiceFee) : (Number(FEE_SETTINGS.labServiceFee) || 0);
        currentLabServiceClinic = Number(a.labServiceClinic) > 0 ? Number(a.labServiceClinic) : (Number(FEE_SETTINGS.labServiceClinic) || 0);
        renderFeeCalculatorUI();
        renderSelectedLabSummary();

        if (typeof runSafetyChecks === 'function' && !window.IS_RECEPTION_VIEW) runSafetyChecks();
        if (typeof checkVitalFlags === 'function' && !window.IS_RECEPTION_VIEW) checkVitalFlags();
        updateApptStatus(a.synced ? 'synced' : 'local', a.synced ? '☁️ Synced' : '🟢 Saved');
        if (typeof updateReceptionVisitUI === 'function') updateReceptionVisitUI(a);

        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
  }

  function getFreshAge(patient) {
    if (!patient) return '';
    const currentYear = new Date().getFullYear();
    const bYear = parseInt(patient.birthYear, 10);
    if (bYear && bYear > 1900 && bYear <= currentYear) {
      return (currentYear - bYear).toString();
    }
    return patient.age || '';
  }

  // ===================================================
  // PATIENT PROFILE MERGE & CONSOLIDATION LOGIC
  // ===================================================
  let ALL_MERGE_PATIENTS = [];

  function openMergeModal(prefillMasterId = null, prefillDupId = null) {
    if (!document.getElementById('mergeMasterSearch')) {
      const m = document.getElementById('mergeModal');
      if (m) m.style.display = 'flex';
      return;
    }
    if (!db) return alert("Database is not ready yet.");

    const txP = db.transaction(["patients"], "readonly");
    txP.objectStore("patients").getAll().onsuccess = function(e) {
      ALL_MERGE_PATIENTS = (e.target.result || []).filter(p => p.name && !p.name.startsWith("[MERGED"));
      if (ALL_MERGE_PATIENTS.length < 2) {
        return alert("You need at least 2 active patient records in the database to perform a merge.");
      }

      ALL_MERGE_PATIENTS.sort((a, b) => (a.name || "").localeCompare(b.name || ""));

      document.getElementById('mergeMasterSearch').value = '';
      document.getElementById('mergeDuplicateSearch').value = '';

      if (prefillMasterId && prefillDupId && prefillMasterId !== prefillDupId) {
        document.getElementById('mergeMasterId').value = prefillMasterId;
        document.getElementById('mergeDuplicateId').value = prefillDupId;
      } else {
        document.getElementById('mergeMasterId').value = ALL_MERGE_PATIENTS[0].patientId;
        document.getElementById('mergeDuplicateId').value = ALL_MERGE_PATIENTS[1].patientId;
      }

      filterMergeList('master');
      filterMergeList('duplicate');
      renderMergeComparison();

      document.getElementById('mergeModal').style.display = 'flex';
    };
  }

  function closeMergeModal() {
    document.getElementById('mergeModal').style.display = 'none';
  }

  function filterMergeList(side) {
    const isMaster = side === 'master';
    const query = document.getElementById(isMaster ? 'mergeMasterSearch' : 'mergeDuplicateSearch').value.toLowerCase().trim();
    const container = document.getElementById(isMaster ? 'mergeMasterList' : 'mergeDuplicateList');
    const selectedId = document.getElementById(isMaster ? 'mergeMasterId' : 'mergeDuplicateId').value;
    const tokens = query.split(/\s+/).filter(Boolean);

    const filtered = ALL_MERGE_PATIENTS.filter(p => {
      if (tokens.length === 0) return true;
      const freshAge = getFreshAge(p);
      const prefix = getMyanmarPrefix(freshAge, p.sex);
      const combined = `${p.patientId} ${prefix}${p.name} ${p.phone || ''} ${p.address || ''}`.toLowerCase();
      return tokens.every(t => combined.includes(t));
    });

    if (filtered.length === 0) {
      container.innerHTML = '<div style="padding: 8px; font-size: 11px; color: #888;">No patients found matching query.</div>';
      return;
    }

    container.innerHTML = filtered.map(p => {
      const freshAge = getFreshAge(p);
      const prefix = getMyanmarPrefix(freshAge, p.sex);
      const isSelected = p.patientId === selectedId;
      const selectClass = isSelected ? (isMaster ? 'selected-master' : 'selected-dup') : '';

      return `
        <div class="merge-patient-option ${selectClass}" onclick="selectMergePatient('${side}', '${p.patientId}')">
          <b>${prefix}${p.name}</b> (${p.sex || '-'}, ${freshAge} yrs)<br>
          <span style="color: #666; font-size: 11px;">ID: <span style="font-family: monospace;">${p.patientId}</span> | Ph: ${p.phone || '-'}</span>
        </div>
      `;
    }).join('');
  }

  function selectMergePatient(side, patientId) {
    const isMaster = side === 'master';
    document.getElementById(isMaster ? 'mergeMasterId' : 'mergeDuplicateId').value = patientId;
    filterMergeList('master');
    filterMergeList('duplicate');
    renderMergeComparison();
  }

  function renderMergeComparison() {
    const masterId = document.getElementById('mergeMasterId').value;
    const dupId = document.getElementById('mergeDuplicateId').value;
    const container = document.getElementById('mergeComparisonContainer');

    if (!masterId || !dupId) {
      container.innerHTML = '<div style="padding: 12px; font-size: 12px; color: #666; text-align: center;">Please select a Master and Duplicate patient above to compare records.</div>';
      return;
    }

    if (masterId === dupId) {
      container.innerHTML = `
        <div style="padding: 12px; background: #fee2e2; border: 1px solid #fca5a5; border-radius: 6px; color: #991b1b; font-weight: bold; text-align: center; font-size: 12px;">
          ⚠️ Primary Master and Duplicate profiles cannot be the same patient! Please select two distinct records.
        </div>
      `;
      return;
    }

    const tx = db.transaction(["patients", "appointments"], "readonly");
    const pStore = tx.objectStore("patients");
    const aStore = tx.objectStore("appointments");
    const aIndex = aStore.index("patientId");

    let pMaster, pDup, apptsMaster = [], apptsDup = [];

    pStore.get(masterId).onsuccess = (e) => pMaster = e.target.result;
    pStore.get(dupId).onsuccess = (e) => pDup = e.target.result;
    aIndex.getAll(masterId).onsuccess = (e) => apptsMaster = e.target.result || [];
    aIndex.getAll(dupId).onsuccess = (e) => apptsDup = e.target.result || [];

    tx.oncomplete = () => {
      if (!pMaster || !pDup) return;

      const renderCard = (p, appts, isMaster) => {
        const freshAge = getFreshAge(p);
        const prefix = getMyanmarPrefix(freshAge, p.sex);
        const titleColor = isMaster ? "#008055" : "#d9534f";
        const badgeBg = isMaster ? "#d4edda" : "#f8d7da";
        const badgeColor = isMaster ? "#155724" : "#721c24";
        const labelText = isMaster ? "KEEP (Primary Master)" : "RETIRE & MERGE (Duplicate)";

        return `
          <div style="border: 2px solid ${titleColor}; border-radius: 6px; padding: 12px; background: #fff;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px dashed #ccc; padding-bottom: 6px; margin-bottom: 8px;">
              <span style="font-weight: bold; color: ${titleColor}; font-size: 13px;">${labelText}</span>
              <span style="background: ${badgeBg}; color: ${badgeColor}; font-weight: bold; font-size: 11px; padding: 2px 6px; border-radius: 4px;">
                ${appts.length} Visit(s)
              </span>
            </div>
            <div style="font-size: 12px; line-height: 1.6;">
              <b>ID:</b> <span style="font-family: monospace;">${p.patientId}</span><br>
              <b>Name:</b> ${prefix}${p.name}<br>
              <b>Demographics:</b> ${p.sex || '-'}, ${freshAge} yrs<br>
              <b>Phone:</b> ${p.phone || '-'}<br>
              <b>Address:</b> ${p.address || '-'}<br>
              <b>PMH:</b> ${p.pmh || 'NR'}<br>
              <b>Allergies:</b> <span style="color: #c00; font-weight: bold;">${p.drugAllergy || 'NKDA'}</span><br>
              <b>Meds:</b> ${p.currentMeds || 'NR'}<br>
              <b>Notes:</b> ${p.doctorNote || 'NR'}
            </div>
          </div>
        `;
      };

      container.innerHTML = `
        <div class="grid">
          ${renderCard(pMaster, apptsMaster, true)}
          ${renderCard(pDup, apptsDup, false)}
        </div>
      `;
    };
  }

  function executePatientMerge() {
    const masterId = document.getElementById('mergeMasterId').value;
    const dupId = document.getElementById('mergeDuplicateId').value;
const nowMs = Date.now();

    if (!masterId || !dupId || masterId === dupId) {
      return alert("Invalid selection. Please choose two distinct patient records to merge.");
    }

    const txRead = db.transaction(["patients", "appointments"], "readonly");
    let pMaster, pDup, apptsToMigrate = [];

    txRead.objectStore("patients").get(masterId).onsuccess = (e) => pMaster = e.target.result;
    txRead.objectStore("patients").get(dupId).onsuccess = (e) => pDup = e.target.result;
    txRead.objectStore("appointments").index("patientId").getAll(dupId).onsuccess = (e) => apptsToMigrate = e.target.result || [];

    txRead.oncomplete = () => {
      if (!pMaster || !pDup) return alert("Failed to read patient records for merge.");

      const confirmMsg = 
        `⚠️ CONFIRM PATIENT CONSOLIDATION:\n\n` +
        `• Keep Master: [${pMaster.patientId}] ${pMaster.name}\n` +
        `• Retire Duplicate: [${pDup.patientId}] ${pDup.name}\n` +
        `• Reassigning: ${apptsToMigrate.length} visit record(s) to ${pMaster.patientId}\n\n` +
        `This will update all historical visits under ${pMaster.patientId} and retire ${pDup.patientId}.\n` +
        `Do you wish to proceed?`;

      if (!confirm(confirmMsg)) return;

      const unionStrings = (strA, strB, fallback) => {
        const cleanA = (strA || "").trim();
        const cleanB = (strB || "").trim();
        if ((!cleanA || cleanA.toUpperCase() === fallback) && (!cleanB || cleanB.toUpperCase() === fallback)) return fallback;
        if (!cleanA || cleanA.toUpperCase() === fallback) return cleanB;
        if (!cleanB || cleanB.toUpperCase() === fallback) return cleanA;
        const set = new Set([...cleanA.split(','), ...cleanB.split(',')].map(s => s.trim()).filter(Boolean));
        return Array.from(set).join(', ');
      };

      const doPmh = document.getElementById('mergeUnionPmh').checked;
      const doAllergies = document.getElementById('mergeUnionAllergies').checked;
      const doMeds = document.getElementById('mergeUnionMeds').checked;

      const finalPmh = doPmh ? unionStrings(pMaster.pmh, pDup.pmh, "NR") : pMaster.pmh;
      const finalAllergies = doAllergies ? unionStrings(pMaster.drugAllergy, pDup.drugAllergy, "NKDA") : pMaster.drugAllergy;
      const finalMeds = doMeds ? unionStrings(pMaster.currentMeds, pDup.currentMeds, "NR") : pMaster.currentMeds;

      let finalDocNote = pMaster.doctorNote || "NR";
      if (pDup.doctorNote && pDup.doctorNote.toUpperCase() !== "NR") {
        const auditTag = `[Merged from ${pDup.patientId} on ${formatDateOnly(new Date())}]: ${pDup.doctorNote}`;
        finalDocNote = finalDocNote.toUpperCase() === "NR" ? auditTag : `${finalDocNote}\n${auditTag}`;
      }

      // 1. Updated Master Patient Object
      const updatedMaster = {
        ...pMaster,
        pmh: finalPmh,
        drugAllergy: finalAllergies,
        currentMeds: finalMeds,
        doctorNote: finalDocNote,
updatedAt: nowMs,
        synced: 0
      };

      // 2. Stripped/Retired Duplicate Patient Object
      const retiredDuplicate = {
        patientId: pDup.patientId,
        name: `[MERGED into ${pMaster.patientId}]`,
        sex: pDup.sex || "Male",
        age: "",
        birthYear: "",
        phone: "",
        address: "",
        pmh: "",
        drugAllergy: "",
        currentMeds: "",
        doctorNote: `[Merged into ${pMaster.patientId} on ${formatDateOnly(new Date())}]`,
        type: "patient",
updatedAt: nowMs,
        synced: 0
      };

      // 3. Batch commit in IndexedDB
      const txWrite = db.transaction(["patients", "appointments"], "readwrite");
      const pStore = txWrite.objectStore("patients");
      const aStore = txWrite.objectStore("appointments");

      pStore.put(updatedMaster);
      pStore.put(retiredDuplicate);

      apptsToMigrate.forEach(appt => {
        appt.patientId = masterId;
        appt.patientName = updatedMaster.name;
        appt.sex = updatedMaster.sex;
        appt.synced = 0;
        appt.updatedAt = nowMs;
        aStore.put(appt);
      });

      txWrite.oncomplete = () => {
        closeMergeModal();
        updatePatientCache();
        updateTodayAppointmentCount();
        executeSearch();
renderTodayQueueUI();
pushPatientToSupabase(updatedMaster);
pushPatientToSupabase(retiredDuplicate);
apptsToMigrate.forEach(a => pushApptToSupabase(a));

        alert(`✅ Patient Consolidation Complete!\n- Retained: [${masterId}] ${updatedMaster.name}\n- Reallocated: ${apptsToMigrate.length} appointment(s)\n- Retired: ${dupId}`);
        viewPatientTimeline(masterId);
      };
    };
  }

// ===========================================================================
  // CLINIC PROFILE CONFIGURATION ENGINE & DYNAMIC PRINT INJECTOR
  // ===========================================================================

function handleLogoUpload(input) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];

  if (file.size > 300 * 1024) {
    alert("Please select a compressed logo image smaller than 300 KB to avoid browser storage limits.");
    input.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const base64Data = e.target.result;
    try {
      localStorage.setItem('floca_clinic_logo', base64Data);
    } catch (err) {
      alert("❌ Could not save logo: browser storage is full. Please use a smaller image.");
      input.value = "";
      return;
    }

    const preview = document.getElementById('cfgLogoPreview');
    if (preview) {
      preview.src = base64Data;
      preview.style.display = 'inline-block';
    }

    injectPrintBranding();

    if (typeof pushSettingToSupabase === 'function') {
      pushSettingToSupabase('clinic_logo', base64Data);
    }

    alert("✅ Logo uploaded and saved permanently!");
  };
  reader.readAsDataURL(file);
}

  const DEFAULT_CLINIC_PROFILE = {
    nameEn: "Clinical Medical Center",
    nameMm: "အထွေထွေရောဂါကုဆေးခန်း",
    phone: "091234567",
    hours: "နံနက် ၉ နာရီမှ နေ့လည် ၁၂ နာရီထိ / ညနေ ၄ နာရီမှ ည ၈ နာရီထိ",
    address: "အမှတ် ---၊ ----လမ်း၊ -- ရပ်ကွက်၊ ----မြို့နယ်",
    services: [
      "အထွေထွေ ရောဂါအမျိုးမျိုး ကုသပေးခြင်း",
      "သွေးအုပ်စုခွဲပေးခြင်း၊ အသည်းရောင် အသားဝါ B, C ပိုး၊ HIV ပိုးများ ရှိမရှိ စစ်ဆေးပေးခြင်း",
      "ကျောက်ကပ်၊ အသည်း စသည်တို့အပြင် အခြားသော ရောဂါအမျိုးမျိုးအတွက် သွေးဓာတ်ခွဲစမ်းသပ်ပေးခြင်း",
      "ကာကွယ်ဆေးအမျိုးမျိုးအတွက် တိုင်ပင်ခြင်း၊ ထိုးနှံပေးခြင်း",
      "ECG ဆွဲပေးခြင်း",
      "၃ လခံ သားဆက်တားဆေးထိုးပေးခြင်း",
      "လက်မောင်း အရေပြားအောက် တာရှည်ခံ သားဆက်တားဆေးပစ္စည်း ထုတ်/ထည့်ပေးခြင်း",
      "အသေးစားခွဲစိတ်မှုများ ပြုလုပ်ပေးခြင်း",
      "အိမ်တိုင်ရာရောက် ဆေးကုသဝန်ဆောင်မှု ပြုလုပ်ပေးခြင်း",
      "အခြားသော ရောဂါများအတွက် တိုင်ပင်ဆွေးနွေးနိုင်ခြင်း စသည့် ကုသမှုများကို ဆောင်ရွက်ပေးနေပါသည်။"
    ]
  };

  let CLINIC_PROFILE = { ...DEFAULT_CLINIC_PROFILE };

  function loadClinicProfileFromStorage() {
    try {
      const saved = localStorage.getItem('floca_clinic_profile');
      if (saved) {
        CLINIC_PROFILE = Object.assign({}, DEFAULT_CLINIC_PROFILE, JSON.parse(saved));
      }
    } catch (e) {
      console.warn("Using default clinic profile:", e);
    }
  }

  function saveClinicProfileSettings() {
    CLINIC_PROFILE.nameEn = document.getElementById('cfgClinicNameEn').value.trim() || DEFAULT_CLINIC_PROFILE.nameEn;
    CLINIC_PROFILE.nameMm = document.getElementById('cfgClinicNameMm').value.trim() || DEFAULT_CLINIC_PROFILE.nameMm;
    CLINIC_PROFILE.phone = document.getElementById('cfgClinicPhone').value.trim() || DEFAULT_CLINIC_PROFILE.phone;
    CLINIC_PROFILE.hours = document.getElementById('cfgClinicHours').value.trim() || DEFAULT_CLINIC_PROFILE.hours;
    CLINIC_PROFILE.address = document.getElementById('cfgClinicAddress').value.trim() || DEFAULT_CLINIC_PROFILE.address;
    
    const lines = document.getElementById('cfgClinicServices').value.split('\n').map(s => s.trim()).filter(Boolean);
    CLINIC_PROFILE.services = lines.length > 0 ? lines : DEFAULT_CLINIC_PROFILE.services;

    localStorage.setItem('floca_clinic_profile', JSON.stringify(CLINIC_PROFILE));
    updateAppHeaderAndTitle();
    pushSettingToSupabase('clinic_profile', CLINIC_PROFILE);
    alert("Clinic Branding saved successfully!");
  }

  function updateAppHeaderAndTitle() {
    loadClinicProfileFromStorage();
    const clinicName = CLINIC_PROFILE.nameEn || "MD Clinic";
    document.title = `${clinicName} Medical Record System`;

    const mainHeader = document.getElementById('mainAppHeader');
    if (mainHeader) {
      mainHeader.innerText = `🩺 ${clinicName} Medical Record System`;
    }
  }

  function injectPrintBranding() {
    loadClinicProfileFromStorage();

    const customLogo = localStorage.getItem('floca_clinic_logo');
    document.querySelectorAll('.clinic-logo-img, #printPatientCard img, #printPrescription img, .rx-header img').forEach(img => {
      if (customLogo) {
        img.src = customLogo;
        img.style.display = 'inline-block';
      } else {
        img.removeAttribute('src');
        img.style.display = 'none';
      }
    });

    // 1. Text elements using English Clinic Name
    const enNameElements = [
      'rxClinicTitle', 'labClinicTitle', 'imgClinicTitle', 
      'refClinicTitle', 'mcClinicTitle', 'fitClinicTitle', 
      'pocClinicTitle', 'vaxClinicTitle', 'bpClinicTitle', 'sugarClinicTitle',
      'rxFooterName', 'labFooterName', 'imgFooterName', 'refFooterName',
      'mcFooterName', 'fitFooterName', 'pocFooterName', 'vaxFooterName',
      'cardClinicNameEn', 'recClinicTitle', 'recFooterName'
    ];
    enNameElements.forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        if (id === 'rxClinicTitle' || id === 'cardClinicNameEn') {
          el.innerText = `🩺 ${CLINIC_PROFILE.nameEn}`;
        } else {
          el.innerText = CLINIC_PROFILE.nameEn;
        }
      }
    });

    // 2. Subtitle / Address & Phone lines
    const addressPhoneStr = `${CLINIC_PROFILE.address} | Ph: ${CLINIC_PROFILE.phone}`;
    const subTitleElements = [
      'rxClinicSubtitle', 'labClinicSubtitle', 'imgClinicSubtitle', 
      'refClinicSubtitle', 'vaxClinicSubtitle', 'bpClinicSubtitle', 'sugarClinicSubtitle', 'recClinicSubtitle'
    ];
    subTitleElements.forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerText = addressPhoneStr;
    });
  }

  function renderSettingsUI() {
    // 0. Populate Clinic Branding Settings

const savedLogo = localStorage.getItem('floca_clinic_logo');
    const preview = document.getElementById('cfgLogoPreview');
    if (preview) {
      if (savedLogo) {
        preview.src = savedLogo;
        preview.style.display = 'inline-block';
      } else {
        preview.style.display = 'none';
      }
    }
    const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val; };
    setVal('cfgClinicNameEn', CLINIC_PROFILE.nameEn);
    setVal('cfgClinicNameMm', CLINIC_PROFILE.nameMm);
    setVal('cfgClinicPhone', CLINIC_PROFILE.phone);
    setVal('cfgClinicHours', CLINIC_PROFILE.hours);
    setVal('cfgClinicAddress', CLINIC_PROFILE.address);
    setVal('cfgClinicServices', (CLINIC_PROFILE.services || []).join('\n'));

    // 1. Quick Pick Prescriptions
    const qList = document.getElementById('cfgQuickList');
    if (qList) {
      qList.innerHTML = GLOBAL_QUICK_PICK_DRUGS.map((item, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:4px 8px; border-bottom:1px solid #f1f5f9; font-size:12px;">
          <span><b>[${item.category || 'General'}]</b> ${item.drug}</span>
          <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-weight:bold; font-size:14px;" onclick="removeQuickPickItem(${idx})">&times;</button>
        </div>
      `).join('');
    }

    // 2. Allergy Classes
    const aList = document.getElementById('cfgAllergyList');
    if (aList) {
      aList.innerHTML = Object.keys(ALLERGY_GROUPS).map(grp => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:4px 8px; border-bottom:1px solid #f1f5f9; font-size:12px;">
          <span><b>${grp}:</b> ${ALLERGY_GROUPS[grp].join(', ')}</span>
          <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-weight:bold; font-size:14px;" onclick="removeAllergyGroup('${escapeJsStr(grp)}')">&times;</button>
        </div>
      `).join('');
    }

    // 3. Interaction Matrix
    const iList = document.getElementById('cfgInteractionList');
    if (iList) {
      iList.innerHTML = INTERACTION_RULES.map((rule, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:4px 8px; border-bottom:1px solid #f1f5f9; font-size:12px;">
          <span><b>${rule.drugA} + ${rule.drugB}:</b> <span style="color:#d97706;">${rule.severity}</span></span>
          <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-weight:bold; font-size:14px;" onclick="removeInteractionRuleItem(${idx})">&times;</button>
        </div>
      `).join('');
    }

    // 4. Lab Catalog
    const labList = document.getElementById('cfgLabList');
    if (labList) {
      labList.innerHTML = GLOBAL_LAB_CATALOG.map((item, idx) => {
        const price = Number(item.price) || 0;
        const clinic = Number(item.clinic) || 0;
        const docShare = Math.max(0, price - clinic);
        return `
          <div class="fee-cfg-row" title="Click to edit" onclick="editLabCatalogItem(${idx})">
            <span><b>[${item.category || 'General'}]</b> ${item.testName} — <b>${formatKs(price)} Ks</b> <i style="color:#64748b;">(Clinic: ${formatKs(clinic)} | Doctor: ${formatKs(docShare)})</i></span>
            <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-weight:bold; font-size:14px;" onclick="event.stopPropagation(); removeLabCatalogItem(${idx})">&times;</button>
          </div>
        `;
      }).join('');
    }

    // 5. Imaging Catalog
    const imgList = document.getElementById('cfgImgList');
    if (imgList) {
      imgList.innerHTML = GLOBAL_IMG_CATALOG.map((item, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:4px 8px; border-bottom:1px solid #f1f5f9; font-size:12px;">
          <span><b>[${item.modality}]</b> ${item.scanName}</span>
          <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-weight:bold; font-size:14px;" onclick="removeImagingCatalogItem(${idx})">&times;</button>
        </div>
      `).join('');
    }

    // 6. Rapid POC Catalog
    const pocList = document.getElementById('cfgPocList');
    if (pocList) {
      pocList.innerHTML = GLOBAL_RAPID_CATALOG.map((item, idx) => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:4px 8px; border-bottom:1px solid #f1f5f9; font-size:12px;">
          <span><b>${item.testName}</b> <i style="color:#666;">(${item.testKey})</i> &rarr; [${item.options}]</span>
          <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-weight:bold; font-size:14px;" onclick="removeRapidCatalogItem(${idx})">&times;</button>
        </div>
      `).join('');
    }

    // 7. Vaccine Protocols
    const vaxList = document.getElementById('cfgVaxList');
    if (vaxList) {
      let savedProtocols = {};
      try { savedProtocols = JSON.parse(localStorage.getItem('floca_vaccine_protocols') || '{}'); } catch(e) {}
      
      const pKeys = Object.keys(savedProtocols);
      if (pKeys.length === 0) {
        vaxList.innerHTML = '<span style="font-size:12px; color:#888;">No custom vaccine protocols saved yet.</span>';
      } else {
        vaxList.innerHTML = pKeys.map(k => {
          const proto = savedProtocols[k];
          const safeKey = escapeJsStr(k);
          const doseStr = (proto.doses || []).map((d, dIdx) => 
            `• ${d.label} (+${d.offsetDays || 0}d, +${d.offsetMonths || 0}m, +${d.offsetYears || 0}y) <a href="#" style="color:#c00; text-decoration:none;" onclick="removeVaccineDose('${safeKey}', ${dIdx})">&times;</a>`
          ).join('<br>');

          return `
            <div style="padding:8px; border-bottom:1px solid #e2e8f0; font-size:12px;">
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-weight:bold; color:#008055;">${proto.name} (Key: ${k})</span>
                <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-size:11px;" onclick="deleteVaccineProtocol('${safeKey}')">🗑️ Delete Protocol</button>
              </div>
              <div style="margin-top:4px; padding-left:12px; color:#444;">${doseStr}</div>
            </div>
          `;
        }).join('');
      }
    }

    // 7b. Fee Settings & Catalog
    const svcInput = document.getElementById('cfgServiceCharge');
    if (svcInput) svcInput.value = FEE_SETTINGS.serviceCharge;
    const hvInput = document.getElementById('cfgHomeVisitCharge');
    if (hvInput) hvInput.value = FEE_SETTINGS.homeVisitCharge;
    const docInput = document.getElementById('cfgDoctorFee');
    if (docInput) docInput.value = FEE_SETTINGS.doctorFee;
    const hvDocInput = document.getElementById('cfgHomeVisitDoctorFee');
    if (hvDocInput) hvDocInput.value = FEE_SETTINGS.homeVisitDoctorFee !== undefined ? FEE_SETTINGS.homeVisitDoctorFee : 15000;
    const labSvcInput = document.getElementById('cfgLabServiceFee');
    if (labSvcInput) labSvcInput.value = FEE_SETTINGS.labServiceFee !== undefined ? FEE_SETTINGS.labServiceFee : 0;
    const labSvcClinicInput = document.getElementById('cfgLabServiceClinic');
    if (labSvcClinicInput) labSvcClinicInput.value = FEE_SETTINGS.labServiceClinic !== undefined ? FEE_SETTINGS.labServiceClinic : 0;
    const showRxCb = document.getElementById('cfgShowFeeOnRx');
    if (showRxCb) showRxCb.checked = !!FEE_SETTINGS.showOnPrescription;

    const feeList = document.getElementById('cfgFeeList');
    if (feeList) {
      const lockedHtml = `
        <div class="fee-cfg-row locked-row" title="Click to edit price above" onclick="focusBaseFeeInput('cfgServiceCharge')">
          <span>🔒 <b>[System]</b> Service Charge — <b>${formatKs(FEE_SETTINGS.serviceCharge)} Ks</b> <i style="color:#64748b;">(Clinic: ${formatKs(FEE_SETTINGS.serviceCharge)} | Doctor: 0)</i></span>
          <span style="font-size:11px; color:#0284c7;">Edit Price ↑</span>
        </div>
        <div class="fee-cfg-row locked-row" title="Click to edit price above" onclick="focusBaseFeeInput('cfgHomeVisitCharge')">
          <span>🔒 <b>[System]</b> Home Visit Charge — <b>${formatKs(FEE_SETTINGS.homeVisitCharge)} Ks</b> <i style="color:#64748b;">(Clinic: ${formatKs(FEE_SETTINGS.homeVisitCharge)} | Doctor: 0)</i></span>
          <span style="font-size:11px; color:#0284c7;">Edit Price ↑</span>
        </div>
        <div class="fee-cfg-row locked-row" title="Click to edit price above" onclick="focusBaseFeeInput('cfgDoctorFee')">
          <span>🔒 <b>[System]</b> Doctor Fees — <b>${formatKs(FEE_SETTINGS.doctorFee)} Ks</b> <i style="color:#64748b;">(Clinic: 0 | Doctor: ${formatKs(FEE_SETTINGS.doctorFee)})</i></span>
          <span style="font-size:11px; color:#0284c7;">Edit Price ↑</span>
        </div>
        <div class="fee-cfg-row locked-row" title="Click to edit price above" onclick="focusBaseFeeInput('cfgHomeVisitDoctorFee')">
          <span>🔒 <b>[System]</b> Home Visit Doctor Fees — <b>${formatKs(FEE_SETTINGS.homeVisitDoctorFee !== undefined ? FEE_SETTINGS.homeVisitDoctorFee : 15000)} Ks</b> <i style="color:#64748b;">(Clinic: 0 | Doctor: ${formatKs(FEE_SETTINGS.homeVisitDoctorFee !== undefined ? FEE_SETTINGS.homeVisitDoctorFee : 15000)})</i></span>
          <span style="font-size:11px; color:#0284c7;">Edit Price ↑</span>
        </div>
        <div class="fee-cfg-row locked-row" title="Click to edit price above" onclick="focusBaseFeeInput('cfgLabServiceFee')">
          <span>🔒 <b>[System]</b> Lab service — <b>${formatKs(FEE_SETTINGS.labServiceFee)} Ks</b> <i style="color:#64748b;">(Auto when labs billed | Clinic: ${formatKs(FEE_SETTINGS.labServiceClinic || 0)} | Doctor: ${formatKs(Math.max(0, (Number(FEE_SETTINGS.labServiceFee) || 0) - (Number(FEE_SETTINGS.labServiceClinic) || 0)))})</i></span>
          <span style="font-size:11px; color:#0284c7;">Edit Price ↑</span>
        </div>
      `;
      const itemsHtml = GLOBAL_FEE_CATALOG.map((item, idx) => {
        const price = Number(item.price) || 0;
        const clinic = Number(item.clinic) || 0;
        const docShare = Math.max(0, price - clinic);
        return `
          <div class="fee-cfg-row" title="Click to edit" onclick="editFeeCatalogItem(${idx})">
            <span><b>[${item.category || 'Procedure'}]</b> ${item.name} — <b>${formatKs(price)} Ks</b> <i style="color:#64748b;">(Clinic: ${formatKs(clinic)} | Doctor: ${formatKs(docShare)})</i></span>
            <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-weight:bold; font-size:14px;" onclick="event.stopPropagation(); removeFeeCatalogItem(${idx})">&times;</button>
          </div>
        `;
      }).join('');
      feeList.innerHTML = lockedHtml + itemsHtml;
    }

    // 7c. Injection Price List
    const injList = document.getElementById('cfgInjList');
    if (injList) {
      if (GLOBAL_INJECTION_CATALOG.length === 0) {
        injList.innerHTML = '<div style="padding:8px; font-size:12px; color:#888;">No injections added yet.</div>';
      } else {
        injList.innerHTML = GLOBAL_INJECTION_CATALOG.map((item, idx) => {
          const price = Number(item.price) || 0;
          const clinic = Number(item.clinic) || 0;
          const docShare = Math.max(0, price - clinic);
          return `
            <div class="fee-cfg-row" title="Click to edit" onclick="editInjectionCatalogItem(${idx})">
              <span>💉 <b>${item.name}</b> — <b>${formatKs(price)} Ks</b> <i style="color:#64748b;">(Clinic: ${formatKs(clinic)} | Doctor: ${formatKs(docShare)})</i></span>
              <button type="button" style="background:none; border:none; color:#c00; cursor:pointer; font-weight:bold; font-size:14px;" onclick="event.stopPropagation(); removeInjectionCatalogItem(${idx})">&times;</button>
            </div>
          `;
        }).join('');
      }
    }

    // 8. Connection inputs (Supabase, Google Apps Script, Gemini)
    const sbUrlEl = document.getElementById('cfgSupabaseUrl');
    if (sbUrlEl) sbUrlEl.value = localStorage.getItem('floca_supabase_url') || '';
    const sbKeyEl = document.getElementById('cfgSupabaseKey');
    if (sbKeyEl) sbKeyEl.value = localStorage.getItem('floca_supabase_key') || '';

    const scriptUrlInput = document.getElementById('cfgScriptUrlInput');
    if (scriptUrlInput) scriptUrlInput.value = localStorage.getItem('floca_script_url') || '';
    const geminiInput = document.getElementById('cfgGeminiKeyInput');
    if (geminiInput) geminiInput.value = localStorage.getItem('floca_gemini_key') || '';
  }

  // Quick Pick Item Handlers
  function addQuickPickItem() {
    const cat = document.getElementById('cfgQuickCat').value.trim() || 'General';
    const drug = document.getElementById('cfgQuickDrug').value.trim();
    if (!drug) return alert("Medication name and instruction required.");

    GLOBAL_QUICK_PICK_DRUGS.push({ category: cat, drug: drug });
    localStorage.setItem('floca_quick_pick_drugs', JSON.stringify(GLOBAL_QUICK_PICK_DRUGS));
    pushSettingToSupabase('quick_pick_drugs', GLOBAL_QUICK_PICK_DRUGS);
    document.getElementById('cfgQuickDrug').value = '';
    renderQuickPickUI();
    renderSettingsUI();
  }
  function removeQuickPickItem(idx) {
    GLOBAL_QUICK_PICK_DRUGS.splice(idx, 1);
    localStorage.setItem('floca_quick_pick_drugs', JSON.stringify(GLOBAL_QUICK_PICK_DRUGS));
    pushSettingToSupabase('quick_pick_drugs', GLOBAL_QUICK_PICK_DRUGS);
    renderQuickPickUI();
    renderSettingsUI();
  }

  // Allergy Group Handlers
  function addAllergyGroupItem() {
    const grp = document.getElementById('cfgAllergyGroup').value.trim().toLowerCase();
    const members = document.getElementById('cfgAllergyMembers').value.trim().toLowerCase();
    if (!grp || !members) return alert("Group name and members required.");

    ALLERGY_GROUPS[grp] = members.split(',').map(s => s.trim()).filter(Boolean);
    localStorage.setItem('floca_drug_rules', JSON.stringify(ALLERGY_GROUPS));
    pushSettingToSupabase('drug_rules', ALLERGY_GROUPS);
    document.getElementById('cfgAllergyGroup').value = '';
    document.getElementById('cfgAllergyMembers').value = '';
    renderSettingsUI();
  }
  function removeAllergyGroup(grp) {
    delete ALLERGY_GROUPS[grp];
    localStorage.setItem('floca_drug_rules', JSON.stringify(ALLERGY_GROUPS));
    pushSettingToSupabase('drug_rules', ALLERGY_GROUPS);
    renderSettingsUI();
  }

  // Interaction Rule Handlers
  function addInteractionRuleItem() {
    const drugA = document.getElementById('cfgIntDrugA').value.trim().toLowerCase();
    const drugB = document.getElementById('cfgIntDrugB').value.trim().toLowerCase();
    const sev = document.getElementById('cfgIntSeverity').value.trim() || 'Caution Interaction';
    if (!drugA || !drugB) return alert("Both drugs required.");

    INTERACTION_RULES.push({ drugA: drugA, drugB: drugB, severity: sev });
    localStorage.setItem('floca_interaction_rules', JSON.stringify(INTERACTION_RULES));
    pushSettingToSupabase('interaction_rules', INTERACTION_RULES);
    document.getElementById('cfgIntDrugA').value = '';
    document.getElementById('cfgIntDrugB').value = '';
    document.getElementById('cfgIntSeverity').value = '';
    renderSettingsUI();
  }
  function removeInteractionRuleItem(idx) {
    INTERACTION_RULES.splice(idx, 1);
    localStorage.setItem('floca_interaction_rules', JSON.stringify(INTERACTION_RULES));
    pushSettingToSupabase('interaction_rules', INTERACTION_RULES);
    renderSettingsUI();
  }

  // Lab Catalog Handlers

  function removeLabCatalogItem(idx) {
    if (editingLabIndex === idx) cancelLabEdit();
    GLOBAL_LAB_CATALOG.splice(idx, 1);
    localStorage.setItem('floca_lab_catalog', JSON.stringify(GLOBAL_LAB_CATALOG));
    pushSettingToSupabase('lab_catalog', GLOBAL_LAB_CATALOG);
    renderSettingsUI();
    renderLabBillingList();
  }

  // Imaging Catalog Handlers
  function addImagingCatalogItem() {
    const mod = document.getElementById('cfgImgModality').value.trim() || 'General';
    const scan = document.getElementById('cfgImgScan').value.trim();
    if (!scan) return alert("Imaging scan name required.");

    GLOBAL_IMG_CATALOG.push({ modality: mod, scanName: scan });
    localStorage.setItem('floca_imaging_catalog', JSON.stringify(GLOBAL_IMG_CATALOG));
    pushSettingToSupabase('imaging_catalog', GLOBAL_IMG_CATALOG);
    document.getElementById('cfgImgScan').value = '';
    renderSettingsUI();
  }
  function removeImagingCatalogItem(idx) {
    GLOBAL_IMG_CATALOG.splice(idx, 1);
    localStorage.setItem('floca_imaging_catalog', JSON.stringify(GLOBAL_IMG_CATALOG));
    pushSettingToSupabase('imaging_catalog', GLOBAL_IMG_CATALOG);
    renderSettingsUI();
  }

  // Rapid POC Test Handlers
  function addRapidCatalogItem() {
    const key = document.getElementById('cfgPocKey').value.trim().toLowerCase();
    const name = document.getElementById('cfgPocName').value.trim();
    const opts = document.getElementById('cfgPocOpts').value.trim() || 'Negative, POSITIVE';
    if (!key || !name) return alert("Test key and test name required.");

    GLOBAL_RAPID_CATALOG.push({ testKey: key, testName: name, options: opts });
    localStorage.setItem('floca_rapid_catalog', JSON.stringify(GLOBAL_RAPID_CATALOG));
    pushSettingToSupabase('rapid_catalog', GLOBAL_RAPID_CATALOG);
    document.getElementById('cfgPocKey').value = '';
    document.getElementById('cfgPocName').value = '';
    document.getElementById('cfgPocOpts').value = '';
    renderSettingsUI();
  }
  function removeRapidCatalogItem(idx) {
    GLOBAL_RAPID_CATALOG.splice(idx, 1);
    localStorage.setItem('floca_rapid_catalog', JSON.stringify(GLOBAL_RAPID_CATALOG));
    pushSettingToSupabase('rapid_catalog', GLOBAL_RAPID_CATALOG);
    renderSettingsUI();
  }

  // Vaccine Protocol & Dose Handlers
  function addVaccineDoseItem() {
    const key = document.getElementById('cfgVaxKey').value.trim().toLowerCase();
    const name = document.getElementById('cfgVaxName').value.trim();
    const label = document.getElementById('cfgVaxLabel').value.trim();
    const days = parseInt(document.getElementById('cfgVaxDays').value, 10) || 0;
    const months = parseInt(document.getElementById('cfgVaxMonths').value, 10) || 0;
    const years = parseInt(document.getElementById('cfgVaxYears').value, 10) || 0;

    if (!key || !name || !label) {
      return alert("Protocol Key, Protocol Name, and Dose Label are required.");
    }

    let savedProtocols = {};
    try { savedProtocols = JSON.parse(localStorage.getItem('floca_vaccine_protocols') || '{}'); } catch(e) {}

    if (!savedProtocols[key]) {
      savedProtocols[key] = { name: name, doses: [] };
    }
    savedProtocols[key].name = name;
    savedProtocols[key].doses.push({
      label: label,
      offsetDays: days,
      offsetMonths: months,
      offsetYears: years
    });

    localStorage.setItem('floca_vaccine_protocols', JSON.stringify(savedProtocols));
    pushSettingToSupabase('vaccine_protocols', savedProtocols);
    document.getElementById('cfgVaxLabel').value = '';
    document.getElementById('cfgVaxDays').value = '';
    document.getElementById('cfgVaxMonths').value = '';
    document.getElementById('cfgVaxYears').value = '';
    populateVaccineDropdown();
    renderSettingsUI();
  }

  function removeVaccineDose(key, doseIdx) {
    let savedProtocols = {};
    try { savedProtocols = JSON.parse(localStorage.getItem('floca_vaccine_protocols') || '{}'); } catch(e) {}
    if (savedProtocols[key] && savedProtocols[key].doses) {
      savedProtocols[key].doses.splice(doseIdx, 1);
      localStorage.setItem('floca_vaccine_protocols', JSON.stringify(savedProtocols));
      pushSettingToSupabase('vaccine_protocols', savedProtocols);
      populateVaccineDropdown();
      renderSettingsUI();
    }
  }

  function deleteVaccineProtocol(key) {
    if (!confirm(`Delete entire protocol "${key}"?`)) return;
    let savedProtocols = {};
    try { savedProtocols = JSON.parse(localStorage.getItem('floca_vaccine_protocols') || '{}'); } catch(e) {}
    delete savedProtocols[key];
    localStorage.setItem('floca_vaccine_protocols', JSON.stringify(savedProtocols));
    pushSettingToSupabase('vaccine_protocols', savedProtocols);
    populateVaccineDropdown();
    renderSettingsUI();
  }

  function saveSystemCredentials() {
    const scriptUrl = document.getElementById('cfgScriptUrlInput').value.trim();
    const geminiKey = document.getElementById('cfgGeminiKeyInput').value.trim();
    const sbUrl = document.getElementById('cfgSupabaseUrl').value.trim();
    const sbKey = document.getElementById('cfgSupabaseKey').value.trim();

    if (sbUrl) localStorage.setItem('floca_supabase_url', sbUrl);
    else localStorage.removeItem('floca_supabase_url');

    if (sbKey) localStorage.setItem('floca_supabase_key', sbKey);
    else localStorage.removeItem('floca_supabase_key');

    if (scriptUrl) localStorage.setItem('floca_script_url', scriptUrl);
    else localStorage.removeItem('floca_script_url');

    if (geminiKey) localStorage.setItem('floca_gemini_key', geminiKey);
    else localStorage.removeItem('floca_gemini_key');

    initSupabaseClient();
    alert("Connection parameters saved successfully.");
  }


  async function importFromGoogleSheets() {
    if (!navigator.onLine) return alert("Internet connection required to download database.");
    if (!db) return alert("Database not ready yet.");

    const scriptUrl = window.getScriptUrl();
    if (!scriptUrl) return alert("Cold Back Up URL is required to import data.");

    const confirmImport = confirm(
  "📥 FAST FULL DATABASE DOWNLOAD FROM COLD BACKUP\n\n" +
  "This will download your complete backup and write it to IndexedDB in a single fast batch.\n\n" +
  "Proceed with loading Cold Backup data?"
);
    if (!confirmImport) return;

    try {
      document.getElementById('statusMsg').innerText = "Downloading database snapshot from Cold Backup...";
      const response = await fetch(scriptUrl, { method: "GET", redirect: "follow" });
      if (!response.ok) throw new Error("HTTP Error: " + response.status);
      
      const data = await response.json();
      if (data.result === "error") throw new Error(data.error);

      let pCount = 0;
      let aCount = 0;
      const currentYear = new Date().getFullYear();
      const nowMs = Date.now();
      const tempPatientMap = {};

      // 1. FAST SINGLE-TRANSACTION WRITE: PATIENTS
      if (data.patients && Array.isArray(data.patients) && data.patients.length > 0) {
        const txP = db.transaction(["patients"], "readwrite");
        const pStore = txP.objectStore("patients");

        data.patients.forEach(p => {
          const pId = String(p.patientId || (Array.isArray(p) ? p[0] : "") || "").trim();
          if (!pId) return;

          const pName = String(p.name || (Array.isArray(p) ? p[1] : "") || "");
          const pSex = String(p.sex || (Array.isArray(p) ? p[2] : "") || "Male");
          const rawBirthYear = parseInt(p.birthYear || (Array.isArray(p) ? p[3] : "0"), 10);
          let calculatedAge = "";
          if (rawBirthYear > 1900 && rawBirthYear <= currentYear) {
            calculatedAge = (currentYear - rawBirthYear).toString();
          } else {
            calculatedAge = String(p.age || (Array.isArray(p) ? p[4] : "") || "");
          }

          tempPatientMap[pId] = { name: pName, sex: pSex, age: calculatedAge };

          pStore.put({
            patientId: pId,
            name: pName,
            sex: pSex,
            birthYear: rawBirthYear ? rawBirthYear.toString() : "",
            age: calculatedAge,
            pmh: String(p.pmh || (Array.isArray(p) ? p[5] : "") || ""),
            drugAllergy: String(p.drugAllergy || (Array.isArray(p) ? p[6] : "") || ""),
            currentMeds: String(p.currentMeds || (Array.isArray(p) ? p[7] : "") || ""),
            doctorNote: String(p.doctorNote || (Array.isArray(p) ? p[8] : "") || ""),
            phone: String(p.phone || (Array.isArray(p) ? p[9] : "") || ""),
            address: String(p.address || (Array.isArray(p) ? p[10] : "") || ""),
            type: "patient",
            synced: 1,
            updatedAt: nowMs
          });
          pCount++;
        });

        await new Promise(resolve => { txP.oncomplete = resolve; });
      }

      // 2. FAST SINGLE-TRANSACTION WRITE: APPOINTMENTS (WITH DEMOGRAPHIC RECOVERY)
      if (data.appointments && Array.isArray(data.appointments) && data.appointments.length > 0) {
        const txA = db.transaction(["appointments"], "readwrite");
        const aStore = txA.objectStore("appointments");

        data.appointments.forEach(a => {
          const aId = String(a.appointmentId || (Array.isArray(a) ? a[0] : "") || "").trim();
          const targetPid = String(a.patientId || (Array.isArray(a) ? a[1] : "") || "").trim();
          if (!aId || !targetPid) return;

          const pInfo = tempPatientMap[targetPid] || globalPatientMapCache[targetPid] || {};
          const resolvedName = String(a.patientName || (Array.isArray(a) ? a[2] : "") || pInfo.name || "").trim();
          const resolvedSex = String(a.sex || (Array.isArray(a) ? a[3] : "") || pInfo.sex || "Male").trim();

          const apptRec = {
            appointmentId: aId,
            patientId: targetPid,
            patientName: resolvedName,
            sex: resolvedSex,
            date: String(a.date || (Array.isArray(a) ? a[4] : "") || ""),
            chiefComplaint: String(a.chiefComplaint || (Array.isArray(a) ? a[5] : "") || ""),
            history: String(a.history || (Array.isArray(a) ? a[6] : "") || ""),
            bp: String(a.bp || (Array.isArray(a) ? a[7] : "") || ""),
            pr: String(a.pr || (Array.isArray(a) ? a[8] : "") || ""),
            spo2: String(a.spo2 || (Array.isArray(a) ? a[9] : "") || ""),
            examinations: String(a.examinations || (Array.isArray(a) ? a[10] : "") || ""),
            investigations: String(a.investigations || (Array.isArray(a) ? a[11] : "") || ""),
            diagnosis: String(a.diagnosis || (Array.isArray(a) ? a[12] : "") || ""),
            treatments: String(a.treatments || (Array.isArray(a) ? a[13] : "") || ""),
            followUp: String(a.followUp || (Array.isArray(a) ? a[14] : "") || ""),
            doctorNote: String(a.doctorNote || (Array.isArray(a) ? a[15] : "") || ""),
            type: "appointment",
            synced: 1,
            updatedAt: nowMs
          };
          if (a.feeTotal !== undefined || a.feeItems !== undefined || a.labItems !== undefined || a.isHomeVisit !== undefined) {
            apptRec.isHomeVisit = !!a.isHomeVisit;
            if (a.serviceCharge !== undefined) apptRec.serviceCharge = Number(a.serviceCharge);
            if (a.homeVisitCharge !== undefined) apptRec.homeVisitCharge = Number(a.homeVisitCharge);
            if (a.doctorFee !== undefined) apptRec.doctorFee = Number(a.doctorFee);
            apptRec.doctorFoc = !!a.doctorFoc;
            apptRec.feeItems = Array.isArray(a.feeItems) ? a.feeItems : [];
            apptRec.labServiceFee = Number(a.labServiceFee) || 0;
            apptRec.labServiceClinic = Number(a.labServiceClinic) || 0;
            apptRec.labItems = Array.isArray(a.labItems) ? a.labItems : [];
            apptRec.labTotal = Number(a.labTotal) || 0;
            apptRec.feeTotal = Number(a.feeTotal) || 0;
            apptRec.clinicTotal = Number(a.clinicTotal) || 0;
            apptRec.doctorTotal = Number(a.doctorTotal) || 0;
          }
          aStore.put(apptRec);
          aCount++;
        });

        await new Promise(resolve => { txA.oncomplete = resolve; });
      }

      // 3. FAST IMPORT: CLINIC PRESETS & SETTINGS
      if (data.settings && typeof data.settings === 'object') {
        const s = data.settings;
        if (s.clinic_logo) {
          localStorage.setItem('floca_clinic_logo', s.clinic_logo);
          injectPrintBranding();
        }
        if (s.clinic_profile) {
          localStorage.setItem('floca_clinic_profile', JSON.stringify(s.clinic_profile));
          CLINIC_PROFILE = Object.assign({}, DEFAULT_CLINIC_PROFILE, s.clinic_profile);
          updateAppHeaderAndTitle();
        }
        if (s.quick_pick_drugs) {
          localStorage.setItem('floca_quick_pick_drugs', JSON.stringify(s.quick_pick_drugs));
          GLOBAL_QUICK_PICK_DRUGS = s.quick_pick_drugs;
          renderQuickPickUI();
        }
        if (s.drug_rules) {
          localStorage.setItem('floca_drug_rules', JSON.stringify(s.drug_rules));
          ALLERGY_GROUPS = s.drug_rules;
        }
        if (s.interaction_rules) {
          localStorage.setItem('floca_interaction_rules', JSON.stringify(s.interaction_rules));
          INTERACTION_RULES = s.interaction_rules;
        }
        if (s.lab_catalog) {
          localStorage.setItem('floca_lab_catalog', JSON.stringify(s.lab_catalog));
          GLOBAL_LAB_CATALOG = s.lab_catalog;
        }
        if (s.imaging_catalog) {
          localStorage.setItem('floca_imaging_catalog', JSON.stringify(s.imaging_catalog));
          GLOBAL_IMG_CATALOG = s.imaging_catalog;
        }
        if (s.rapid_catalog) {
          localStorage.setItem('floca_rapid_catalog', JSON.stringify(s.rapid_catalog));
          GLOBAL_RAPID_CATALOG = s.rapid_catalog;
        }
        if (s.vaccine_protocols) {
          localStorage.setItem('floca_vaccine_protocols', JSON.stringify(s.vaccine_protocols));
          populateVaccineDropdown();
        }
        if (s.fee_catalog) {
          localStorage.setItem('floca_fee_catalog', JSON.stringify(s.fee_catalog));
          GLOBAL_FEE_CATALOG = s.fee_catalog;
          renderFeeCalculatorUI();
        }
        if (s.fee_settings) {
          FEE_SETTINGS = Object.assign({}, FEE_SETTINGS, s.fee_settings);
          localStorage.setItem('floca_fee_settings', JSON.stringify(FEE_SETTINGS));
          currentServiceCharge = FEE_SETTINGS.serviceCharge;
          currentHomeVisitCharge = FEE_SETTINGS.homeVisitCharge;
          currentDoctorFee = FEE_SETTINGS.doctorFee;
          currentHomeVisitDoctorFee = FEE_SETTINGS.homeVisitDoctorFee !== undefined ? FEE_SETTINGS.homeVisitDoctorFee : 15000;
          currentLabServiceFee = FEE_SETTINGS.labServiceFee !== undefined ? FEE_SETTINGS.labServiceFee : 0;
          currentLabServiceClinic = FEE_SETTINGS.labServiceClinic !== undefined ? FEE_SETTINGS.labServiceClinic : 0;
          renderFeeCalculatorUI();
          renderSelectedLabSummary();
        }
        if (s.injection_catalog) {
          localStorage.setItem('floca_injection_catalog', JSON.stringify(s.injection_catalog));
          GLOBAL_INJECTION_CATALOG = s.injection_catalog;
          renderFeeCalculatorUI();
        }
      }

      alert("Import Successful!\n- Patients: " + pCount + "\n- Appointments: " + aCount + "\n\nClinic presets and catalogs loaded into settings.");
      document.getElementById('statusMsg').innerText = "Database snapshot loaded successfully.";

      updatePatientStatus('synced', '☁️ Synced');
      updateApptStatus('synced', '☁️ Synced');
      updatePatientCache(); 
      updateTodayAppointmentCount();
      renderTodayQueueUI();

    } catch (err) {
      console.error(err);
      alert("Failed to download data: " + err.message);
      document.getElementById('statusMsg').innerText = "Download failed.";
    }
  }

  async function syncAllToSheets(isAuto = false, forceOverwrite = false) {
    if (!navigator.onLine) {
      if (!isAuto) alert("Internet connection required to backup records.");
      return;
    }
    if (!db) {
      if (!isAuto) alert("Database is not ready yet.");
      return;
    }

    const scriptUrl = window.getScriptUrl();
    if (!scriptUrl) {
      if (!isAuto) alert("Cold Back Up URL is required to backup data.");
      return;
    }

    const txPR = db.transaction(["patients"], "readonly");
    const allPatients = await new Promise(r => txPR.objectStore("patients").getAll().onsuccess = e => r(e.target.result || []));

    const pNameMap = {};
    allPatients.forEach(p => {
      pNameMap[p.patientId] = { name: p.name, sex: p.sex };
    });

    const txAR = db.transaction(["appointments"], "readonly");
    const allAppts = await new Promise(r => txAR.objectStore("appointments").getAll().onsuccess = e => r(e.target.result || []));

    allAppts.forEach(a => {
      const pInfo = pNameMap[a.patientId] || globalPatientMapCache[a.patientId] || {};
      a.patientName = a.patientName || pInfo.name || "";
      a.sex = a.sex || pInfo.sex || "Male";
    });

    // Package all current local configurations & catalogs
    const currentSettings = {
      clinic_profile: JSON.parse(localStorage.getItem('floca_clinic_profile') || '{}'),
      clinic_logo: localStorage.getItem('floca_clinic_logo') || '',
      quick_pick_drugs: GLOBAL_QUICK_PICK_DRUGS,
      drug_rules: ALLERGY_GROUPS,
      interaction_rules: INTERACTION_RULES,
      lab_catalog: GLOBAL_LAB_CATALOG,
      imaging_catalog: GLOBAL_IMG_CATALOG,
      rapid_catalog: GLOBAL_RAPID_CATALOG,
      fee_catalog: GLOBAL_FEE_CATALOG,
      fee_settings: FEE_SETTINGS,
      injection_catalog: GLOBAL_INJECTION_CATALOG,
      vaccine_protocols: JSON.parse(localStorage.getItem('floca_vaccine_protocols') || '{}')
    };

    if (!isAuto) {
      const confirmSync = confirm(
        "☁️ UNIFIED FULL BACKUP TO Cold Back Up\n\n" +
        "Records to Snapshot:\n" +
        "• " + allPatients.length + " Patient Profile(s)\n" +
        "• " + allAppts.length + " Appointment Record(s)\n" +
        "• Complete Clinic Settings, Drug Rules & Catalogs\n\n" +
        "This will update all three tabs (Patients, Appointments, Settings) in Cold Back Up. Proceed?"
      );
      if (!confirmSync) return;
    }

    try {
      const statusPrefix = isAuto ? "[Daily Auto-Backup] " : "";
      document.getElementById('statusMsg').innerText = statusPrefix + "Uploading database & presets to Cold Back Up...";

      const sbUrl = localStorage.getItem('floca_supabase_url') || '';
      const sbKey = localStorage.getItem('floca_supabase_key') || '';
      const gemKey = localStorage.getItem('floca_gemini_key') || '';

      const payload = {
        type: "full_backup_overwrite",
        force_overwrite: forceOverwrite,
        patients: allPatients,
        appointments: allAppts,
        settings: currentSettings,
        supabase_creds: {
          url: sbUrl,
          key: sbKey
        },
        gemini_key: gemKey
      };

      const res = await fetch(scriptUrl, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });

      const result = await res.json();
      if (result.result === "success") {
        const txPW = db.transaction(["patients"], "readwrite");
        const pStore = txPW.objectStore("patients");
        allPatients.forEach(p => { p.synced = 1; pStore.put(p); });
        await new Promise(r => txPW.oncomplete = r);

        const txAW = db.transaction(["appointments"], "readwrite");
        const aStore = txAW.objectStore("appointments");
        allAppts.forEach(a => { a.synced = 1; aStore.put(a); });
        await new Promise(r => txAW.oncomplete = r);

        localStorage.setItem('floca_last_sheets_auto_backup', Date.now().toString());

        updatePatientStatus('synced', '☁️ Synced');
        updateApptStatus('synced', '☁️ Synced');
        updateTodayAppointmentCount();

        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        document.getElementById('statusMsg').innerText = `☁️ Cold Back Up completed (${timeStr}). All data secure.`;

        if (!isAuto) {
          alert(`✅ Unified Backup Successful!\n\nSynchronized:\n• ${result.patientsCount} Patients\n• ${result.appointmentsCount} Appointments\n• Clinic Presets & Catalogs`);
        }
      } else if (result.code === "SAFETY_BLOCK" && !isAuto && !forceOverwrite) {
        if (confirm("⚠️ " + result.error + "\n\nForce overwrite the Cold Backup anyway?")) {
          return syncAllToSheets(false, true);
        }
        document.getElementById('statusMsg').innerText = "Cold Backup cancelled (safety block).";
      } else {
        throw new Error(result.error || "Server rejected backup upload");
      }
    } catch(err) {
      console.error("Backup error:", err);
      if (!isAuto) {
        alert("❌ Backup Failed:\n" + err.message + "\n\nYour data remains safe in IndexedDB.");
      }
      document.getElementById('statusMsg').innerText = "Backup skipped or failed. Local data remains safe.";
    }
  }

function checkAndTriggerDailySheetsBackup() {
    if (!navigator.onLine) return;
    const scriptUrl = localStorage.getItem('floca_script_url');
    if (!scriptUrl) return; // Silent return if user hasn't configured Google Apps Script yet

    const lastBackup = parseInt(localStorage.getItem('floca_last_sheets_auto_backup') || '0', 10);
    const TWENTY_HOURS_MS = 20 * 60 * 60 * 1000;

    // Trigger only if 20 hours have passed since the previous cold backup
    if (Date.now() - lastBackup > TWENTY_HOURS_MS) {
      console.log("20-hour window elapsed. Scheduling silent daily Google Sheet backup...");
      // Delay 15 seconds to ensure system boot & Supabase pull are completely finished
      setTimeout(() => {
        syncAllToSheets(true);
      }, 15000);
    }
  }


  function printPatientCard() {
injectPrintBranding();
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Select or create a Patient profile first.");

    // Dynamic Clinic Branding
    document.getElementById('cardClinicNameMm').innerText = CLINIC_PROFILE.nameMm;
    document.getElementById('cardClinicAddress').innerHTML = `${CLINIC_PROFILE.address}<br>📞 ${CLINIC_PROFILE.phone} (ဆေးခန်းချိန် အတွင်းသာ)`;
    document.getElementById('cardClinicHours').innerHTML = `<b>ဆေးခန်းဖွင့်ချိန်:</b> ${CLINIC_PROFILE.hours}`;
    document.getElementById('cardServicesTitle').innerText = `${CLINIC_PROFILE.nameMm} တွင် ရရှိနိုင်သော ဝန်ဆောင်မှုများ`;
    
    const sList = document.getElementById('cardServicesList');
    sList.innerHTML = (CLINIC_PROFILE.services || []).map(s => `<li>${s}</li>`).join('');

    // Patient Information
    const rawName = document.getElementById('pName').value || '-';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;
    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== '-' ? `${prefix}${rawName}` : '-';

    document.getElementById('cardPName').innerText = formattedName;
    document.getElementById('cardPAgeSex').innerText = `${ageVal || '-'} yrs / ${sexVal}`;
    document.getElementById('cardPPhone').innerText = document.getElementById('pPhone').value.trim() || 'None';
    document.getElementById('cardPAddress').innerText = document.getElementById('pAddress').value.trim() || 'None';
    document.getElementById('cardPmh').innerText = formatAsBullets(document.getElementById('pPmh').value, 'None reported');
    document.getElementById('cardAllergy').innerText = formatAsBullets(document.getElementById('pAllergy').value, 'NKDA');
    document.getElementById('cardCurrentMeds').innerText = formatAsBullets(document.getElementById('pCurrentMeds').value, 'None');
    document.getElementById('cardPrintDate').innerText = formatDateOnly(new Date());

    document.body.className = 'printing-card';
    window.print();
    document.body.className = '';
  }

  function printPrescription() {
    injectPrintBranding();
    const pId = document.getElementById('pId').value.trim();
    const aId = document.getElementById('aId').value.trim();

    if (!pId || !aId) return alert("Please select or save a Patient Profile and Appointment Visit first.");

    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;
    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? `${prefix}${rawName}` : 'N/A';

    // Retrieve appointment date from the active form field
    const rawApptDate = document.getElementById('aDate').value.trim();
    const resolvedDate = rawApptDate ? formatDateOnly(rawApptDate) : formatDateOnly(new Date());

    document.getElementById('rxPName').innerText = formattedName;
    document.getElementById('rxPAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('rxPAllergy').innerText = formatAsBullets(document.getElementById('pAllergy').value, 'NKDA');
    
    // Set to the actual appointment visit date
    document.getElementById('rxDate').innerText = resolvedDate;
    
    document.getElementById('rxCc').innerText = document.getElementById('aCc').value || 'N/A';
    document.getElementById('rxHistory').innerText = document.getElementById('aHistory').value || 'None';
    
    const bp = document.getElementById('aBp').value;
    const pr = document.getElementById('aPr').value;
    const spo2 = document.getElementById('aSpo2').value;
    document.getElementById('rxVitals').innerText = `BP: ${bp || 'N/A'}, PR: ${pr || 'N/A'} bpm, SpO2: ${spo2 || 'N/A'}%`;

    document.getElementById('rxExam').innerText = document.getElementById('aExam').value || 'Unremarkable';
    document.getElementById('rxInv').innerText = document.getElementById('aInv').value || 'None';
    document.getElementById('rxDiag').innerText = document.getElementById('aDiag').value || 'N/A';

    const rawRx = document.getElementById('aTreatments').value;
    const parsedRx = parseDrugList(rawRx);
    const rxTbody = document.getElementById('rxRows');
    
    if (parsedRx.length > 0) {
      rxTbody.innerHTML = parsedRx.map((drug, i) => `<tr><td style="text-align: center;"><b>${i + 1}</b></td><td><b>${drug}</b></td></tr>`).join('');
    } else {
      rxTbody.innerHTML = `<tr><td colspan="2">No treatments prescribed.</td></tr>`;
    }

    const rxFeeBox = document.getElementById('rxFeeSummaryBox');
    if (rxFeeBox) {
      if (FEE_SETTINGS.showOnPrescription) {
        const totals = getVisitFeeTotals();
        const procedureCharges = totals.svc + totals.procTotal;
        document.getElementById('rxFeeDoctor').innerText = currentDoctorFoc ? '0 Ks (FOC)' : `${formatKs(totals.docCharged)} Ks`;
        document.getElementById('rxFeeProcedure').innerText = `${formatKs(procedureCharges)} Ks`;
        document.getElementById('rxFeeLab').innerText = `${formatKs(totals.labTotal)} Ks`;
        document.getElementById('rxFeeTotal').innerText = `${formatKs(totals.grandTotal)} Ks`;
        rxFeeBox.style.display = 'block';
      } else {
        rxFeeBox.style.display = 'none';
      }
    }

    document.getElementById('rxFollowUp').innerText = document.getElementById('aFollowUp').value || 'PRN';

    document.body.className = 'printing-rx';
    window.print();
    document.body.className = '';
  }

  function openLabModal() {
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    document.getElementById('labFormDate').value = formatDateOnly(new Date());
    document.getElementById('labIndication').value = document.getElementById('aDiag').value || document.getElementById('aCc').value || '';
    document.getElementById('labCustomInput').value = '';

    document.getElementById('labModal').style.display = 'flex';
  }

  function closeLabModal() { document.getElementById('labModal').style.display = 'none'; }

  function printLabRequest() {
injectPrintBranding();
    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;

    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? `${prefix}${rawName}` : 'N/A';

    let requestedTests = [];
    const customText = document.getElementById('labCustomInput').value.trim();
    if (customText) {
      requestedTests = customText.split(',').map(s => s.trim()).filter(Boolean);
    }

    if (requestedTests.length === 0) return alert("Please type at least one test or investigation.");

    document.getElementById('labPName').innerText = formattedName;
    document.getElementById('labPAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('labPrintDate').innerText = document.getElementById('labFormDate').value;
    document.getElementById('labPrintIndication').innerText = document.getElementById('labIndication').value || 'None specified';

    const tbody = document.getElementById('labPrintRows');
    tbody.innerHTML = requestedTests.map((test, index) => `<tr><td style="text-align: center;"><b>${index + 1}</b></td><td><b>${test}</b></td></tr>`).join('');

    closeLabModal();
    document.body.className = 'printing-lab';
    window.print();
    document.body.className = '';
  }

  function openImagingModal() {
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    document.getElementById('imgFormDate').value = formatDateOnly(new Date());
    document.getElementById('imgIndication').value = document.getElementById('aDiag').value || document.getElementById('aCc').value || '';
    document.getElementById('imgCustomInput').value = '';
    
    document.getElementById('imgContrast').value = 'None';
    document.getElementById('imgCreatinine').value = '';
    document.getElementById('imgCreatinineDate').value = '';
    document.getElementById('imgMriSafety').checked = false;

    const container = document.getElementById('dynamicImagingGrid');
    container.innerHTML = GLOBAL_IMG_CATALOG.map((item, idx) => `
      <label class="lab-item">
        <input type="checkbox" class="img-check" value="${item.scanName}"> 
        ${item.scanName}
      </label>
    `).join('');

    document.getElementById('imagingModal').style.display = 'flex';
  }

  function closeImagingModal() { document.getElementById('imagingModal').style.display = 'none'; }

  function printImagingRequest() {
injectPrintBranding();
    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;

    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? `${prefix}${rawName}` : 'N/A';

    let requestedTests = [];
    document.querySelectorAll('.img-check:checked').forEach(cb => requestedTests.push(cb.value));

    const customText = document.getElementById('imgCustomInput').value.trim();
    if (customText) {
      const customArray = customText.split(',').map(s => s.trim()).filter(Boolean);
      requestedTests = requestedTests.concat(customArray);
    }

    if (requestedTests.length === 0) return alert("Please select at least one scan or type a custom imaging request.");

    document.getElementById('imgPName').innerText = formattedName;
    document.getElementById('imgPAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('imgPrintDate').innerText = document.getElementById('imgFormDate').value;
    document.getElementById('imgPrintIndication').innerText = document.getElementById('imgIndication').value || 'None specified';

    const contrast = document.getElementById('imgContrast').value;
    const creat = document.getElementById('imgCreatinine').value.trim();
    const creatDate = document.getElementById('imgCreatinineDate').value.trim();
    const mriSafe = document.getElementById('imgMriSafety').checked;
    const allergies = document.getElementById('pAllergy').value;
    const advBlock = document.getElementById('printAdvancedImaging');

    if (contrast !== 'None' || creat !== '' || mriSafe) {
      document.getElementById('printImgContrast').innerText = contrast;
      document.getElementById('printImgCreatinine').innerText = creat || 'Not provided';
      document.getElementById('printImgCreatinineDate').innerText = creatDate ? `(Tested: ${creatDate})` : '';
      document.getElementById('printImgMri').innerText = mriSafe ? 'Yes' : 'Not Cleared / N/A';
      document.getElementById('printImgAllergy').innerText = formatAsBullets(allergies, 'NKDA');
      advBlock.style.display = 'block';
    } else {
      advBlock.style.display = 'none';
    }

    const tbody = document.getElementById('imgPrintRows');
    tbody.innerHTML = requestedTests.map((test, index) => `<tr><td style="text-align: center;"><b>${index + 1}</b></td><td><b>${test}</b></td></tr>`).join('');

    closeImagingModal();
    document.body.className = 'printing-imaging';
    window.print();
    document.body.className = '';
  }

  function openReferralModal() {
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    document.getElementById('refFormDate').value = formatDateOnly(new Date());
    document.getElementById('refPriority').value = 'Routine';
    document.getElementById('refTo').value = '';
    document.getElementById('refReason').value = 'further evaluation and management';
    document.getElementById('refDx').value = document.getElementById('aDiag').value || document.getElementById('aCc').value || 'Unspecified Condition';

    const ccText = document.getElementById('aCc').value.trim();
    const historyText = document.getElementById('aHistory').value.trim();
    const combinedHistory = [];
    if (ccText) combinedHistory.push(`Chief Complaint: ${ccText}`);
    if (historyText) combinedHistory.push(`History: ${historyText}`);
    document.getElementById('refCcHistory').value = combinedHistory.join('\n');

    document.getElementById('refExam').value = document.getElementById('aExam').value.trim() || '';
    document.getElementById('refInv').value = document.getElementById('aInv').value.trim() || '';
    document.getElementById('refTreatment').value = document.getElementById('aTreatments').value.trim() || '';
    document.getElementById('refCustomNotes').value = '';

    // Pre-fill saved referring doctor details if previously used
    document.getElementById('refDocName').value = localStorage.getItem('floca_ref_doc_name') || '';
    document.getElementById('refDocCreds').value = localStorage.getItem('floca_ref_doc_creds') || '';

    document.getElementById('referralModal').style.display = 'flex';
  }

  function closeReferralModal() {
    document.getElementById('referralModal').style.display = 'none';
  }

  function printReferralLetter() {
    injectPrintBranding();
    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;
    const refTo = document.getElementById('refTo').value.trim();

    if (!refTo) return alert("Please enter who or where you are referring the patient to.");

    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? `${prefix}${rawName}` : 'N/A';

    document.getElementById('refPrintDate').innerText = document.getElementById('refFormDate').value;

    // Color-code priority (only Urgent/EMERGENCY in red)
    const priority = document.getElementById('refPriority').value;
    const priorityEl = document.getElementById('refPrintPriority');
    priorityEl.innerText = priority;
    if (priority === 'EMERGENCY') {
      priorityEl.style.color = '#c00';
    } else if (priority === 'Urgent') {
      priorityEl.style.color = '#d97706';
    } else {
      priorityEl.style.color = '#008055';
    }

    document.getElementById('refPrintTo').innerText = refTo;
    document.getElementById('refPrintPatientName').innerText = formattedName;
    document.getElementById('refPrintPatientAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('refPrintReason').innerText = document.getElementById('refReason').value.trim() || 'further evaluation and management';
    document.getElementById('refPrintDx').innerText = document.getElementById('refDx').value.trim() || 'Unspecified Condition';

    document.getElementById('refPrintPmh').innerText = formatAsBullets(document.getElementById('pPmh').value, 'None reported');
    document.getElementById('refPrintCurrentMeds').innerText = formatAsBullets(document.getElementById('pCurrentMeds').value, 'None');
    document.getElementById('refPrintAllergy').innerText = formatAsBullets(document.getElementById('pAllergy').value, 'NKDA');

    document.getElementById('refPrintCcHistory').innerText = document.getElementById('refCcHistory').value.trim() || 'Unremarkable';

    const bp = document.getElementById('aBp').value;
    const pr = document.getElementById('aPr').value;
    const spo2 = document.getElementById('aSpo2').value;
    document.getElementById('refPrintVitals').innerText = `BP: ${bp || 'N/A'} | PR: ${pr || 'N/A'} bpm | SpO2: ${spo2 || 'N/A'}%`;

    const examText = document.getElementById('refExam').value.trim();
    const examBlock = document.getElementById('refExamBlock');
    if (examText) {
      document.getElementById('refPrintExam').innerText = examText;
      examBlock.style.display = 'block';
    } else {
      examBlock.style.display = 'none';
    }

    const invText = document.getElementById('refInv').value.trim();
    const invBlock = document.getElementById('refInvBlock');
    if (invText && invText.toUpperCase() !== 'NR') {
      document.getElementById('refPrintInv').innerText = invText;
      invBlock.style.display = 'block';
    } else {
      invBlock.style.display = 'none';
    }

    document.getElementById('refPrintTreatment').innerText = document.getElementById('refTreatment').value.trim() || 'None';

    const customNotes = document.getElementById('refCustomNotes').value.trim();
    const customBlock = document.getElementById('refCustomBlock');
    if (customNotes) {
      document.getElementById('refPrintCustomNotes').innerText = customNotes;
      customBlock.style.display = 'block';
    } else {
      customBlock.style.display = 'none';
    }

    // Save & render optional referring doctor details
    const docName = document.getElementById('refDocName').value.trim();
    const docCreds = document.getElementById('refDocCreds').value.trim();
    localStorage.setItem('floca_ref_doc_name', docName);
    localStorage.setItem('floca_ref_doc_creds', docCreds);

    const docBlock = document.getElementById('refPrintDocBlock');
    if (docName || docCreds) {
      docBlock.innerHTML = [docName ? `<b>${docName}</b>` : '', docCreds].filter(Boolean).join('<br>');
      docBlock.style.display = 'block';
    } else {
      docBlock.style.display = 'none';
    }

    closeReferralModal();
    document.body.className = 'printing-referral';
    window.print();
    document.body.className = '';
  }

  function openMcModal() {
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    const todayStr = formatDateOnly(new Date());
    document.getElementById('mcFormDate').value = todayStr;
    document.getElementById('mcExamDate').value = todayStr;
    document.getElementById('mcStartDate').value = todayStr;
    document.getElementById('mcDays').value = "1";
    
    calculateMcEndDate();

    document.getElementById('mcCondition').value = document.getElementById('aDiag').value || 'an acute medical condition';
    document.getElementById('mcRemarks').value = '';

    document.getElementById('mcModal').style.display = 'flex';
  }

  function closeMcModal() { document.getElementById('mcModal').style.display = 'none'; }

  function calculateMcEndDate() {
    const startStr = document.getElementById('mcStartDate').value.trim();
    const days = parseInt(document.getElementById('mcDays').value, 10) || 1;
    const parts = startStr.split('/');
    if (parts.length === 3) {
      const d = new Date(parts[2], parts[1] - 1, parts[0]);
      if (!isNaN(d.getTime())) {
        d.setDate(d.getDate() + (days - 1));
        const endDay = String(d.getDate()).padStart(2, '0');
        const endMonth = String(d.getMonth() + 1).padStart(2, '0');
        const endYear = d.getFullYear();
        document.getElementById('mcEndDate').value = `${endDay}/${endMonth}/${endYear}`;
      }
    }
  }

  function printMedicalCertificate() {
injectPrintBranding();
    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;

    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? `${prefix}${rawName}` : 'N/A';

    document.getElementById('mcPrintDate').innerText = document.getElementById('mcFormDate').value;
    document.getElementById('mcPrintPatientName').innerText = formattedName;
    document.getElementById('mcPrintAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('mcPrintExamDate').innerText = document.getElementById('mcExamDate').value;
    document.getElementById('mcPrintCondition').innerText = document.getElementById('mcCondition').value || 'an acute illness';
    document.getElementById('mcPrintFitness').innerText = document.getElementById('mcFitness').value;
    document.getElementById('mcPrintDays').innerText = document.getElementById('mcDays').value || '1';
    document.getElementById('mcPrintStartDate').innerText = document.getElementById('mcStartDate').value;
    document.getElementById('mcPrintEndDate').innerText = document.getElementById('mcEndDate').value;

    const remarksText = document.getElementById('mcRemarks').value.trim();
    const remarksBlock = document.getElementById('mcRemarksBlock');
    if (remarksText) {
      document.getElementById('mcPrintRemarks').innerText = remarksText;
      remarksBlock.style.display = 'block';
    } else {
      remarksBlock.style.display = 'none';
    }

    closeMcModal();
    document.body.className = 'printing-mc';
    window.print();
    document.body.className = '';
  }

  function openFitModal() {
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    const todayStr = formatDateOnly(new Date());
    document.getElementById('fitFormDate').value = todayStr;
    document.getElementById('fitExamDate').value = todayStr;

    const bp = document.getElementById('aBp').value.trim();
    const pr = document.getElementById('aPr').value.trim();
    const spo2 = document.getElementById('aSpo2').value.trim();
    const exam = document.getElementById('aExam').value.trim();

    let vitalsStr = '';
    if (bp) vitalsStr += `BP: ${bp} mmHg  `;
    if (pr) vitalsStr += `PR: ${pr} bpm  `;
    if (spo2) vitalsStr += `SpO2: ${spo2}%`;

    document.getElementById('fitVitalsSummary').value = vitalsStr || 'Vitals within acceptable limits';
    document.getElementById('fitExamFindings').value = exam || 'Physical examination unremarkable. No contagious signs detected.';
    document.getElementById('fitRestrictions').value = '';
    document.getElementById('fitDoctorNotes').value = '';

    document.getElementById('fitModal').style.display = 'flex';
  }

  function closeFitModal() {
    document.getElementById('fitModal').style.display = 'none';
  }

  function printFitCertificate() {
injectPrintBranding();
    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;

    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? `${prefix}${rawName}` : 'N/A';

    document.getElementById('fitPrintDate').innerText = document.getElementById('fitFormDate').value;
    document.getElementById('fitPrintPatientName').innerText = formattedName;
    document.getElementById('fitPrintAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('fitPrintExamDate').innerText = document.getElementById('fitExamDate').value;

    const certType = document.getElementById('fitCertType').value;
    document.getElementById('fitPrintCertType').innerText = certType;

    const statusVal = document.getElementById('fitStatus').value;
    const fitStatusEl = document.getElementById('fitPrintStatus');
    fitStatusEl.innerText = statusVal.toUpperCase();
    if (statusVal.includes('FIT without restrictions')) {
      fitStatusEl.style.color = '#008055';
    } else if (statusVal.includes('RESTRICTIONS')) {
      fitStatusEl.style.color = '#d35400';
    } else {
      fitStatusEl.style.color = '#c0392b';
    }

    document.getElementById('fitPrintVitals').innerText = document.getElementById('fitVitalsSummary').value || 'Normal';
    document.getElementById('fitPrintExam').innerText = document.getElementById('fitExamFindings').value || 'Unremarkable';

    const restVal = document.getElementById('fitRestrictions').value.trim();
    const restBlock = document.getElementById('fitPrintRestrictionsBlock');
    if (restVal) {
      document.getElementById('fitPrintRestrictions').innerText = restVal;
      restBlock.style.display = 'block';
    } else {
      restBlock.style.display = 'none';
    }

    const docNotes = document.getElementById('fitDoctorNotes').value.trim();
    const docNotesBlock = document.getElementById('fitPrintNotesBlock');
    if (docNotes) {
      document.getElementById('fitPrintDoctorNotes').innerText = docNotes;
      docNotesBlock.style.display = 'block';
    } else {
      docNotesBlock.style.display = 'none';
    }

    closeFitModal();
    document.body.className = 'printing-fit';
    window.print();
    document.body.className = '';
  }

  function openDeathModal() {
    const todayStr = formatDateOnly(new Date());

    const rawName = document.getElementById('pName').value || '';
    const ageVal = document.getElementById('pAge').value || '';
    const sexVal = document.getElementById('pSex').value || 'Male';
    const addrVal = document.getElementById('pAddress')?.value || '';
    const prefix = getMyanmarPrefix(ageVal, sexVal);

    document.getElementById('deathName').value = rawName ? `${prefix}${rawName}` : '';
    document.getElementById('deathAge').value = ageVal;
    document.getElementById('deathSex').value = sexVal;
    document.getElementById('deathDate').value = todayStr;
    document.getElementById('deathIssueDate').value = todayStr;
    document.getElementById('deathTime').value = '';
    document.getElementById('deathResidence').value = addrVal;
    document.getElementById('deathPlace').value = 'Residence / Home';

    document.getElementById('deathCauseA').value = '';
    document.getElementById('deathCauseB').value = '';
    document.getElementById('deathCauseC').value = '';
    document.getElementById('deathCausePart2').value = '';

    document.getElementById('deathModal').style.display = 'flex';
  }

  function closeDeathModal() {
    document.getElementById('deathModal').style.display = 'none';
  }

  function printDeathCertificate(blankMode = false) {
    if (blankMode) {
      document.getElementById('deathPrintIssueDate').innerText = '________________________';
      document.getElementById('deathPrintName').innerText = '____________________________________________________';
      document.getElementById('deathPrintAgeSex').innerText = '____________________ / ____________________';
      document.getElementById('deathPrintResidence').innerText = '____________________________________________________________________________________';
      document.getElementById('deathPrintDateTime').innerText = 'Date: ________________________  |  Time: ________________________';
      document.getElementById('deathPrintPlace').innerText = '____________________________________________________';

      document.getElementById('deathPrintCauseA').innerText = '';
      document.getElementById('deathPrintCauseB').innerText = '';
      document.getElementById('deathPrintCauseC').innerText = '';
      document.getElementById('deathPrintPart2').innerText = '';
      document.getElementById('deathPrintDoctorName').innerText = '____________________________________';
      document.getElementById('deathPrintSama').innerText = '__________________';
    } else {
      const dName = document.getElementById('deathName').value.trim() || '____________________';
      const dAge = document.getElementById('deathAge').value.trim() || '____';
      const dSex = document.getElementById('deathSex').value || '____';
      const dRes = document.getElementById('deathResidence').value.trim() || '________________________________________';
      const dDate = document.getElementById('deathDate').value.trim() || '____/____/________';
      const dTime = document.getElementById('deathTime').value.trim() || '____:____';
      const dPlace = document.getElementById('deathPlace').value.trim() || 'Residence';
      const issueDate = document.getElementById('deathIssueDate').value.trim() || formatDateOnly(new Date());

      document.getElementById('deathPrintIssueDate').innerText = issueDate;
      document.getElementById('deathPrintName').innerText = dName;
      document.getElementById('deathPrintAgeSex').innerText = `${dAge} yrs / ${dSex}`;
      document.getElementById('deathPrintResidence').innerText = dRes;
      document.getElementById('deathPrintDateTime').innerText = `Date: ${dDate} | Time: ${dTime}`;
      document.getElementById('deathPrintPlace').innerText = dPlace;

      document.getElementById('deathPrintCauseA').innerText = document.getElementById('deathCauseA').value.trim();
      document.getElementById('deathPrintCauseB').innerText = document.getElementById('deathCauseB').value.trim();
      document.getElementById('deathPrintCauseC').innerText = document.getElementById('deathCauseC').value.trim();
      document.getElementById('deathPrintPart2').innerText = document.getElementById('deathCausePart2').value.trim();
      document.getElementById('deathPrintDoctorName').innerText = document.getElementById('deathDocName').value.trim() || 'Attending Physician';
      document.getElementById('deathPrintSama').innerText = document.getElementById('deathDocSama').value.trim() || '_______________';
    }

    closeDeathModal();
    document.body.className = 'printing-death';
    window.print();
    document.body.className = '';
  }

  function openPocModal() {
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    document.getElementById('pocFormDate').value = formatDateOnly(new Date());

    const container = document.getElementById('dynamicPocRows');
    container.innerHTML = GLOBAL_RAPID_CATALOG.map((item, idx) => {
      const opts = item.options.split(',').map(o => o.trim()).filter(Boolean);
      const optionsHtml = opts.map(opt => `<option value="${opt}">${opt}</option>`).join('');
      return `
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 6px 0; border-bottom: 1px dashed #eee;">
          <label style="margin: 0; font-size: 13px; font-weight: 600; flex: 1.2;">${item.testName}:</label>
          <select id="poc_field_${idx}" style="flex: 1; padding: 4px 6px; font-size: 12px; margin: 0;" data-testname="${item.testName}">
            <option value="">-- Not Tested --</option>
            ${optionsHtml}
          </select>
        </div>
      `;
    }).join('');

    document.getElementById('pocModal').style.display = 'flex';
  }

  function closePocModal() {
    document.getElementById('pocModal').style.display = 'none';
  }

  function printPocReport() {
injectPrintBranding();
    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;

    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? `${prefix}${rawName}` : 'N/A';

    const results = [];
    GLOBAL_RAPID_CATALOG.forEach((item, idx) => {
      const el = document.getElementById(`poc_field_${idx}`);
      if (el && el.value) {
        results.push({ name: item.testName, val: el.value });
      }
    });

    if (results.length === 0) {
      return alert("Please select at least one test result to generate the report.");
    }

    document.getElementById('pocPName').innerText = formattedName;
    document.getElementById('pocPAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('pocPrintDate').innerText = document.getElementById('pocFormDate').value;

    const tbody = document.getElementById('pocPrintRows');
    tbody.innerHTML = results.map((item, i) => {
      const isAbnormal = item.val === 'REACTIVE' || item.val === 'POSITIVE';
      const valStyle = isAbnormal ? 'color: #c00; font-weight: bold;' : 'font-weight: bold;';
      return `
        <tr>
          <td style="text-align: center;"><b>${i + 1}</b></td>
          <td><b>${item.name}</b></td>
          <td style="${valStyle}">${item.val}</td>
        </tr>
      `;
    }).join('');

    closePocModal();

    document.body.className = 'printing-poc';
    window.print();
    document.body.className = '';
  }

  let CURRENT_VAX_STEPS = [];

  function calculateOffsetDate(baseDate, days, months, years) {
    var target = new Date(baseDate);
    if (days) target.setDate(target.getDate() + days);
    if (months) target.setMonth(target.getMonth() + months);
    if (years) target.setFullYear(target.getFullYear() + years);
    return formatDateOnly(target);
  }

  function populateVaccineDropdown() {
    var select = document.getElementById('vaxProtocolSelect');
    if (!select) return;

    var savedProtocols = {};
    try {
      savedProtocols = JSON.parse(localStorage.getItem('floca_vaccine_protocols') || '{}');
    } catch(e) {}

    var keys = Object.keys(savedProtocols);
    if (keys.length > 0) {
      select.innerHTML = keys.map(function(k) {
        return '<option value="' + k + '">' + savedProtocols[k].name + '</option>';
      }).join('');
    } else {
      select.innerHTML = '<option value="default">No imported protocols found. Click "Import Database".</option>';
    }
  }

  function openVaccineModal() {
    var pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    document.getElementById('vaxStartDate').value = formatDateOnly(new Date());
    populateVaccineDropdown();
    loadVaccineProtocol();
    document.getElementById('vaccineModal').style.display = 'flex';
  }

  function closeVaccineModal() {
    document.getElementById('vaccineModal').style.display = 'none';
  }

  function loadVaccineProtocol() {
    var selectedKey = document.getElementById('vaxProtocolSelect').value;
    var startStr = document.getElementById('vaxStartDate').value;
    var startDate = parseDDMMYYYY(startStr);

    var savedProtocols = {};
    try {
      savedProtocols = JSON.parse(localStorage.getItem('floca_vaccine_protocols') || '{}');
    } catch(e) {}

    var protocol = savedProtocols[selectedKey];

    if (protocol && protocol.doses && protocol.doses.length > 0) {
      CURRENT_VAX_STEPS = protocol.doses.map(function(d) {
        return {
          label: d.label,
          date: calculateOffsetDate(startDate, d.offsetDays, d.offsetMonths, d.offsetYears)
        };
      });
    } else {
      CURRENT_VAX_STEPS = [
        { label: "Dose 1 (Day 0)", date: formatDateOnly(startDate) }
      ];
    }

    renderVaccineEditorRows();
  }

  function recalculateVaccineDates() {
    loadVaccineProtocol();
  }

  function renderVaccineEditorRows() {
    var tbody = document.getElementById('vaxScheduleEditorRows');
    if (!tbody) return;

    tbody.innerHTML = CURRENT_VAX_STEPS.map(function(step, idx) {
      return '<tr>' +
        '<td style="text-align: center;"><b>' + (idx + 1) + '</b></td>' +
        '<td><input type="text" value="' + step.label + '" onchange="CURRENT_VAX_STEPS[' + idx + '].label = this.value" style="font-size: 12px; padding: 4px;"></td>' +
        '<td><input type="text" value="' + step.date + '" onchange="CURRENT_VAX_STEPS[' + idx + '].date = this.value" style="font-size: 12px; padding: 4px; font-weight: bold;"></td>' +
      '</tr>';
    }).join('');
  }

  function printVaccineSchedule() {
injectPrintBranding();
    var rawName = document.getElementById('pName').value || 'N/A';
    var ageVal = document.getElementById('pAge').value;
    var sexVal = document.getElementById('pSex').value;
    var prefix = getMyanmarPrefix(ageVal, sexVal);
    var formattedName = rawName !== 'N/A' ? prefix + rawName : 'N/A';

    var protoSelect = document.getElementById('vaxProtocolSelect');
    var protoTitle = protoSelect.options[protoSelect.selectedIndex] ? protoSelect.options[protoSelect.selectedIndex].text : '';

    document.getElementById('vaxPName').innerText = formattedName;
    document.getElementById('vaxPAgeSex').innerText = (ageVal || 'N/A') + ' yrs / ' + sexVal;
    document.getElementById('vaxPrintIssuedDate').innerText = formatDateOnly(new Date());
    document.getElementById('vaxPrintProtocolTitle').innerText = protoTitle;

    var tbody = document.getElementById('vaxPrintRows');
    tbody.innerHTML = CURRENT_VAX_STEPS.map(function(step, idx) {
      return '<tr>' +
        '<td style="text-align: center;"><b>#' + (idx + 1) + '</b></td>' +
        '<td><b>' + step.label + '</b><br><span style="color: #008055; font-size: 14px;">📅 Target: <b>' + step.date + '</b></span></td>' +
        '<td></td>' +
      '</tr>';
    }).join('');

    closeVaccineModal();
    document.body.className = 'printing-vaccine';
    window.print();
    document.body.className = '';
  }

  function openBpChartModal() {
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    document.getElementById('bpChartDate').value = formatDateOnly(new Date());
    document.getElementById('bpChartDuration').value = "14";
    document.getElementById('bpChartModal').style.display = 'flex';
  }

  function closeBpChartModal() {
    document.getElementById('bpChartModal').style.display = 'none';
  }

  function printBpChart() {
injectPrintBranding();
    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;
    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? prefix + rawName : 'N/A';

    const startDateStr = document.getElementById('bpChartDate').value;
    const startDate = parseDDMMYYYY(startDateStr);

    document.getElementById('bpPrintName').innerText = formattedName;
    document.getElementById('bpPrintAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('bpPrintDate').innerText = startDateStr;
    document.getElementById('bpPrintTarget').innerText = document.getElementById('bpChartTarget').value;

    const duration = parseInt(document.getElementById('bpChartDuration').value, 10) || 14;
    const tbody = document.getElementById('bpPrintRows');
    
    let rowsHtml = '';
    for (let i = 0; i < duration; i++) {
      const rowDate = addDaysToDate(startDate, i);
      rowsHtml += `
        <tr>
          <td style="height: 18px; font-weight: bold; font-size: 10.5px;">${rowDate}</td>
          <td></td><td></td>
          <td></td><td></td>
          <td></td>
        </tr>
      `;
    }
    tbody.innerHTML = rowsHtml;

    closeBpChartModal();
    document.body.className = 'printing-bp';
    window.print();
    document.body.className = '';
  }

  function openSugarChartModal() {
    const pId = document.getElementById('pId').value.trim();
    if (!pId) return alert("Please select or create a Patient Profile first.");

    document.getElementById('sugarChartDate').value = formatDateOnly(new Date());
    document.getElementById('sugarChartDuration').value = "14";
    document.getElementById('sugarChartModal').style.display = 'flex';
  }

  function closeSugarChartModal() {
    document.getElementById('sugarChartModal').style.display = 'none';
  }

  function printSugarChart() {
injectPrintBranding();
    const rawName = document.getElementById('pName').value || 'N/A';
    const ageVal = document.getElementById('pAge').value;
    const sexVal = document.getElementById('pSex').value;
    const prefix = getMyanmarPrefix(ageVal, sexVal);
    const formattedName = rawName !== 'N/A' ? prefix + rawName : 'N/A';

    const startDateStr = document.getElementById('sugarChartDate').value;
    const startDate = parseDDMMYYYY(startDateStr);

    document.getElementById('sugarPrintName').innerText = formattedName;
    document.getElementById('sugarPrintAgeSex').innerText = `${ageVal || 'N/A'} yrs / ${sexVal}`;
    document.getElementById('sugarPrintDate').innerText = startDateStr;
    document.getElementById('sugarPrintFasting').innerText = document.getElementById('sugarTargetFasting').value;
    document.getElementById('sugarPrintPp').innerText = document.getElementById('sugarTargetPp').value;

    const duration = parseInt(document.getElementById('sugarChartDuration').value, 10) || 14;
    const tbody = document.getElementById('sugarPrintRows');
    
    let rowsHtml = '';
    for (let i = 0; i < duration; i++) {
      const rowDate = addDaysToDate(startDate, i);
      rowsHtml += `
        <tr>
          <td style="height: 20px; font-weight: bold; font-size: 10.5px;">${rowDate}</td>
          <td></td><td></td>
          <td></td><td></td>
          <td></td><td></td>
          <td></td>
        </tr>
      `;
    }
    tbody.innerHTML = rowsHtml;

    closeSugarChartModal();
    document.body.className = 'printing-sugar';
    window.print();
    document.body.className = '';
  }


  // ===========================================================================
  // MOBILE BANNER, PRINT FORMS DRAWER, SETUP CODE & SERVICE WORKER HELPERS
  // ===========================================================================
  function updateMobilePatientBanner() {
    const nameEl = document.getElementById('mBannerName');
    if (!nameEl) return;
    const rawName = (document.getElementById('pName')?.value || '').trim();
    const ageVal = (document.getElementById('pAge')?.value || '').trim();
    const sexVal = document.getElementById('pSex')?.value || '';
    const allergy = (document.getElementById('pAllergy')?.value || 'NKDA').trim();
    const prefix = getMyanmarPrefix(ageVal, sexVal);
    nameEl.innerText = rawName ? `${prefix}${rawName}` : 'No patient selected';

    const metaEl = document.getElementById('mBannerMeta');
    if (metaEl) metaEl.innerText = rawName ? `${ageVal || '-'} yrs / ${sexVal}` : 'Tap Profile to enter details';

    const allEl = document.getElementById('mBannerAllergy');
    if (allEl) {
      const hasAllergy = allergy && allergy.toUpperCase() !== 'NKDA' && allergy.toUpperCase() !== 'NR';
      allEl.innerText = hasAllergy ? `🚨 ${allergy}` : 'NKDA';
      allEl.className = hasAllergy ? 'm-pill m-pill-red' : 'm-pill m-pill-green';
    }
  }

  function openMobilePrintMenu() {
    const m = document.getElementById('mobilePrintMenuModal');
    if (m) m.style.display = 'flex';
  }

  function closeMobilePrintMenu() {
    const m = document.getElementById('mobilePrintMenuModal');
    if (m) m.style.display = 'none';
  }

  function toggleMobileEntrySub(panel) {
    const visitPanel = document.getElementById('mVisitPanel');
    const profilePanel = document.getElementById('mProfilePanel');
    const visitBtn = document.getElementById('mSubVisitBtn');
    const profileBtn = document.getElementById('mSubProfileBtn');
    if (!visitPanel || !profilePanel) return;
    const showProfile = panel === 'profile';
    visitPanel.style.display = showProfile ? 'none' : 'block';
    profilePanel.style.display = showProfile ? 'block' : 'none';
    if (visitBtn) visitBtn.classList.toggle('active', !showProfile);
    if (profileBtn) profileBtn.classList.toggle('active', showProfile);
    updateMobilePatientBanner();
  }

  function exportSetupCode() {
    const payload = {
      sbUrl: localStorage.getItem('floca_supabase_url') || '',
      sbKey: localStorage.getItem('floca_supabase_key') || '',
      scriptUrl: localStorage.getItem('floca_script_url') || '',
      geminiKey: localStorage.getItem('floca_gemini_key') || ''
    };
    const encoded = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(encoded).then(
        () => alert("✅ Setup Code copied! Paste it into your phone/tablet Settings → Paste Setup Code."),
        () => prompt("Copy this Setup Code for your other device:", encoded)
      );
    } else {
      prompt("Copy this Setup Code for your other device:", encoded);
    }
  }

  function importSetupCode() {
    const code = prompt("Paste the Setup Code copied from your main device:");
    if (!code || !code.trim()) return;
    try {
      const data = JSON.parse(decodeURIComponent(escape(atob(code.trim()))));
      if (data.sbUrl) localStorage.setItem('floca_supabase_url', data.sbUrl.trim());
      if (data.sbKey) localStorage.setItem('floca_supabase_key', data.sbKey.trim());
      if (data.scriptUrl) localStorage.setItem('floca_script_url', data.scriptUrl.trim());
      if (data.geminiKey) localStorage.setItem('floca_gemini_key', data.geminiKey.trim());
      if (typeof renderSettingsUI === 'function') renderSettingsUI();
      initSupabaseClient();
      alert("✅ Connection settings imported! Pulling latest database from Supabase...");
    } catch (e) {
      alert("❌ Invalid Setup Code. Make sure you copied the entire string.");
    }
  }

  function registerClinicServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(err => console.warn('SW registration skipped:', err));
      });
    }
  }
  registerClinicServiceWorker();
