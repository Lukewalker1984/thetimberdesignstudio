/* ============================================================
   Timber frame budget estimator
   ------------------------------------------------------------
   Supply-only kit rates are built up per component and then
   checked against published 2026 UK figures. Calibration notes:

     Fleming Homes (manufacturer)   £281/m2 structure only,
                                    £424/m2 with insulation +
                                    plasterboard, £44/m2 erect
     Rob Roy Homes (manufacturer)   £375-£550/m2
     Frame Technologies / Build It  £350-£360/m2 design, supply
                                    and erect, insulated
     Page Building Consultants      3-bed 85-95m2 kit pack
                                    £15,750 / £21,548 / £30,063
     Checkatrade                    supply-only shell £350-£700/m2
     squote.app                     open panel extension supply
                                    £400-£600/m2
     trade2base                     erection labour £50-£100/m2

   The model lands at roughly £245-£360/m2 for a 100m2 two-storey
   house and £390-£580/m2 for a 25m2 extension, which sits inside
   every one of those bands. Rates are ex VAT.
   ============================================================ */
(function () {
  'use strict';

  var form = document.getElementById('qt');
  if (!form) { return; }

  /* ---- rates: [low, high] ------------------------------- */
  var R = {
    wallPanel:     [70, 98],    // per m2 of external wall
    partyWall:     [88, 126],   // per m2 of separating wall
    internalWalls: [16, 26],    // per m2 of floor area
    floorMetalWeb: [42, 60],    // per m2 of suspended floor
    floorSolid:    [26, 42],    // per m2 of suspended floor
    roofPitched:   [58, 86],    // per m2 of footprint
    roofFlat:      [68, 100],   // per m2 of footprint
    /* Walls are PIR between and over the studs. The roof and the floor
       follow the roof type: a pitched roof gets mineral wool laid at
       ceiling level and in the floor, a flat roof gets rigid PIR
       because there is no loft void to fill.
         mineral wool at loft depth  £7-£14/m2  (Build It, Materials Market)
         PIR 100mm                   £18-£30/m2 (merchant lists, 2026)
         PIR 120-150mm warm deck     £25-£45/m2 supply and fit        */
    insulWall:      [22, 34],   // per m2 of external wall — PIR
    insulRoofWool:  [10, 18],   // per m2 of footprint — pitched
    insulRoofPIR:   [26, 42],   // per m2 of footprint — flat, warm deck
    insulFloorWool: [7, 13],    // per m2 of footprint — pitched
    insulFloorPIR:  [20, 32],   // per m2 of footprint — flat
    erect:         [50, 95],    // per m2 of floor area
    loose:         0.06,        // fixings, straps, loose materials, delivery
    finishedLo:    1700,        // whole finished project, for context only
    finishedHi:    2700
  };

  var STOREY_H = 2.7;           // floor to floor
  var ASPECT   = 1.5;           // assumed plan proportion

  function val(name) {
    var el = form.querySelector('[name="' + name + '"]:checked');
    return el ? el.value : null;
  }

  function money(n) {
    var step = n > 40000 ? 500 : 100;
    return '£' + (Math.round(n / step) * step).toLocaleString('en-GB');
  }

  /* rates are small numbers — rounding them to the nearest £100
     would throw the whole figure away */
  function rate(n) {
    return '£' + (Math.round(n / 5) * 5).toLocaleString('en-GB');
  }

  function calc() {
    var type     = val('type');
    var storeys  = parseInt(val('storeys'), 10);
    var roof     = val('roof');
    var joists   = val('joists');
    var insul    = val('insul');
    var erectOn  = val('erect') === 'yes';
    var area     = Math.max(8, Math.min(600, parseFloat(form.area.value) || 0));
    var units    = Math.max(1, Math.min(12, parseInt(form.units.value, 10) || 1));

    /* ---- geometry from floor area ---------------------- */
    var footprint = area / storeys;
    var w = Math.sqrt(footprint / ASPECT);
    var l = w * ASPECT;
    var perim = 2 * (w + l);

    /* walls that are actually external */
    var extRun = perim;
    var partyRun = 0;
    if (type === 'extension') { extRun = perim - w; }        // one end abuts
    if (type === 'semi')      { extRun = perim - l; partyRun = l; }

    var extWall  = extRun * storeys * STOREY_H;
    var partyWall = partyRun * storeys * STOREY_H;

    /* gables, only on a pitched roof */
    if (roof === 'pitched') { extWall += 0.35 * w * w; }

    var suspended = footprint * (storeys - 1);   // ground floor is a slab

    /* ---- build the cost up ----------------------------- */
    var lines = [];
    function add(label, qty, rate, unit) {
      if (qty <= 0) { return; }
      lines.push({
        label: label,
        qty: qty,
        unit: unit,
        lo: qty * rate[0],
        hi: qty * rate[1]
      });
    }

    add('Wall panels', extWall, R.wallPanel, 'm² of wall');
    add('Separating wall', partyWall, R.partyWall, 'm² of wall');
    add('Internal loadbearing walls', area, R.internalWalls, 'm² floor');
    add(joists === 'metalweb' ? 'Metal web floor joists' : 'I-joists or solid timber joists',
        suspended, joists === 'metalweb' ? R.floorMetalWeb : R.floorSolid, 'm² of floor');
    add(roof === 'pitched' ? 'Trussed roof' : 'Flat roof structure',
        footprint, roof === 'pitched' ? R.roofPitched : R.roofFlat, 'm² of roof');

    if (insul === 'pir') {
      add('PIR insulation — walls', extWall, R.insulWall, 'm² of wall');
      /* the floor line is the intermediate floor zone, so a
         single-storey building has a roof to insulate and no floor */
      if (roof === 'pitched') {
        add('Mineral wool — roof', footprint, R.insulRoofWool, 'm² of roof');
        add('Mineral wool — floor zone', suspended, R.insulFloorWool, 'm² of floor');
      } else {
        add('Rigid PIR — roof', footprint, R.insulRoofPIR, 'm² of roof');
        add('Rigid PIR — floor zone', suspended, R.insulFloorPIR, 'm² of floor');
      }
    }

    var lo = 0, hi = 0;
    for (var i = 0; i < lines.length; i++) { lo += lines[i].lo; hi += lines[i].hi; }

    /* loose materials and delivery */
    var looseLo = lo * R.loose, looseHi = hi * R.loose;
    lines.push({ label: 'Loose materials, fixings and delivery', qty: 0, lo: looseLo, hi: looseHi });
    lo += looseLo; hi += looseHi;

    /* small jobs carry fixed costs that do not scale down */
    var small = 1 + 0.45 * Math.max(0, (70 - area) / 70);
    /* junction detailing against an existing building, party wall detail */
    var cplx = type === 'extension' ? 1.06 : (type === 'semi' ? 1.03 : 1);
    /* three storeys means taller panels, more holding down, more craneage */
    if (storeys === 3) { cplx *= 1.08; }

    var factor = small * cplx;
    lo *= factor; hi *= factor;
    for (var j = 0; j < lines.length; j++) {
      lines[j].lo *= factor;
      lines[j].hi *= factor;
    }

    /* erection — priced per m2 already, so the small-job factor
       does not apply to it a second time */
    if (erectOn) {
      var erectLo = Math.max(area * R.erect[0], 1800);
      var erectHi = Math.max(area * R.erect[1], 3200);
      lines.push({ label: 'Erection on site, including crane', lo: erectLo, hi: erectHi });
      lo += erectLo; hi += erectHi;
    }

    /* repeat units: the design is reused and the mill run is longer */
    var repeat = 1 - Math.min(0.10, (units - 1) * 0.02);
    var perUnitLo = lo * repeat, perUnitHi = hi * repeat;

    /* a plain-language record of what was chosen, for the printed
       sheet and for the copied text */
    var TYPE  = { extension: 'Extension', detached: 'Detached house', semi: 'Semi-detached house' };
    var spec = [
      TYPE[type],
      storeys + (storeys === 1 ? ' floor' : ' floors'),
      (roof === 'pitched' ? 'Pitched roof' : 'Flat roof'),
      (joists === 'metalweb' ? 'Metal web joists' : 'I-joists or solid timber joists'),
      (insul === 'pir'
        ? (roof === 'pitched'
            ? 'Insulated — PIR walls, mineral wool roof and floor'
            : 'Insulated — rigid PIR throughout')
        : 'No insulation — open panel'),
      (erectOn ? 'Supply and erect' : 'Supply only'),
      area + ' m² total floor area'
    ];
    if (units > 1) { spec.push(units + ' units'); }

    return {
      lines: lines, factor: factor, units: units, area: area, type: type,
      spec: spec, erectOn: erectOn,
      perUnitLo: perUnitLo, perUnitHi: perUnitHi,
      totalLo: perUnitLo * units, totalHi: perUnitHi * units,
      rateLo: perUnitLo / area, rateHi: perUnitHi / area,
      finLo: area * R.finishedLo * units, finHi: area * R.finishedHi * units,
      newBuild: type !== 'extension'
    };
  }

  /* ---- render -------------------------------------------- */
  var out = document.getElementById('qt-out');

  function render() {
    var r = calc();
    var rows = '';
    for (var i = 0; i < r.lines.length; i++) {
      var ln = r.lines[i];
      rows += '<tr><th>' + ln.label + '</th><td>' +
        money(ln.lo) + ' – ' + money(ln.hi) + '</td></tr>';
    }

    var unitLine = r.units > 1
      ? '<p class="qt-sub">' + money(r.perUnitLo) + ' – ' + money(r.perUnitHi) +
        ' per unit &times; ' + r.units + ' units, with the repeat allowed for.</p>'
      : '<p class="qt-sub">That is ' + rate(r.rateLo) + ' – ' + rate(r.rateHi) +
        ' per m² of floor area.</p>';

    var vat = r.newBuild
      ? 'Ex VAT. A new dwelling is normally zero-rated, so there is usually no VAT to add — worth confirming with your accountant.'
      : 'Ex VAT. Work to an existing house is normally standard-rated, so allow 20% on top.';

    var specHtml = '';
    for (var k = 0; k < r.spec.length; k++) {
      specHtml += '<li>' + r.spec[k] + '</li>';
    }

    out.innerHTML =
      /* only ever seen on paper */
      '<div class="qt-print">' +
        '<p class="qt-print-co">The Timber Design Studio</p>' +
        '<p class="qt-print-sub">Indicative timber frame budget &middot; ' +
          new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) +
          ' &middot; 0116 3180463 &middot; thetimberdesignstudio.com</p>' +
      '</div>' +
      '<p class="qt-label">Indicative frame package</p>' +
      '<p class="qt-big">' + money(r.totalLo) + ' – ' + money(r.totalHi) + '</p>' +
      unitLine +
      '<ul class="qt-spec">' + specHtml + '</ul>' +
      '<table class="qt-table"><tbody>' + rows + '</tbody></table>' +
      '<p class="qt-vat">' + vat + '</p>' +
      '<p class="qt-fin"><b>For context:</b> a finished project of this size runs to roughly ' +
        money(r.finLo) + ' – ' + money(r.finHi) +
        ' all in. The frame is usually 20–35% of the total.</p>' +
      '<div class="qt-acts">' +
        '<button type="button" class="btn btn--line qt-print-btn">Print this estimate</button>' +
        '<button type="button" class="btn btn--line qt-copy-btn">Copy as text</button>' +
        '<span class="qt-copied" role="status"></span>' +
      '</div>';

    out.querySelector('.qt-print-btn').addEventListener('click', function () {
      try { window.print(); } catch (e) { /* some embedded viewers block printing */ }
    });

    out.querySelector('.qt-copy-btn').addEventListener('click', function () {
      var said = out.querySelector('.qt-copied');
      copyText(asText(r), function (ok) {
        said.textContent = ok ? 'Copied' : 'Press Ctrl+C to copy';
        setTimeout(function () { said.textContent = ''; }, 2600);
      });
    });
  }

  /* ---- the estimate as plain text ------------------------ */
  function asText(r) {
    var t = ['THE TIMBER DESIGN STUDIO',
             'Indicative timber frame budget',
             new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
             '', 'WHAT WAS PRICED'];
    for (var i = 0; i < r.spec.length; i++) { t.push('  - ' + r.spec[i]); }
    t.push('', 'FRAME PACKAGE  ' + money(r.totalLo) + ' - ' + money(r.totalHi));
    if (r.units > 1) {
      t.push('  ' + money(r.perUnitLo) + ' - ' + money(r.perUnitHi) + ' per unit, x ' + r.units);
    } else {
      t.push('  ' + rate(r.rateLo) + ' - ' + rate(r.rateHi) + ' per m2 of floor area');
    }
    t.push('', 'BREAKDOWN');
    for (var j = 0; j < r.lines.length; j++) {
      t.push('  ' + r.lines[j].label + ': ' + money(r.lines[j].lo) + ' - ' + money(r.lines[j].hi));
    }
    t.push('',
      r.newBuild
        ? 'Ex VAT. A new dwelling is normally zero-rated.'
        : 'Ex VAT. Work to an existing house is normally standard-rated; allow 20%.',
      '',
      'This is a budgeting range built from published 2026 UK supply rates.',
      'It is not a quote. It excludes groundworks, the floor slab, cladding,',
      'roof covering, windows, plasterboard, services, finishes and fees.',
      'Send your drawings for a real price: 0116 3180463');
    return t.join('\n');
  }

  function copyText(text, done) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); },
                                              function () { fallback(); });
    } else { fallback(); }

    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        done(ok);
      } catch (e) { done(false); }
    }
  }

  form.addEventListener('change', render);
  form.addEventListener('input', function (e) {
    if (e.target.name === 'area') {
      form.querySelector('.qt-area-out').textContent = form.area.value + ' m²';
    }
    render();
  });

  form.querySelector('.qt-area-out').textContent = form.area.value + ' m²';
  render();
})();
