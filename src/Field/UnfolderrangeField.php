<?php

/**
 * @package     Unfolder
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace ChaoticFishDesign\Module\Unfolder\Site\Field;

\defined('_JEXEC') or die;

use Joomla\CMS\Factory;
use Joomla\CMS\Form\Field\RangeField;
use Joomla\CMS\Language\Text;

/**
 * Range slider with a live value readout, e.g. "70%".
 *
 * Usage: <field type="unfolderrange" min="50" max="85" step="5" unit="%" />
 *
 * Because this field is always on the Unfolder edit screen, it also loads the
 * admin-only helpers once: the live readout and collapsible panel rows.
 */
class UnfolderrangeField extends RangeField
{
    private static bool $assetsAdded = false;

    protected function getInput(): string
    {
        $input = parent::getInput();
        $unit  = (string) ($this->element['unit'] ?? '');
        $value = ($this->value === null || $this->value === '') ? (string) $this->element['default'] : (string) $this->value;

        if (!self::$assetsAdded) {
            self::$assetsAdded = true;
            $this->addAdminAssets();
        }

        return '<div class="unf-range d-flex align-items-center gap-3">' . $input
            . '<output class="badge bg-secondary" for="' . htmlspecialchars($this->id, ENT_QUOTES, 'UTF-8') . '"'
            . ' data-unit="' . htmlspecialchars($unit, ENT_QUOTES, 'UTF-8') . '" style="min-width:4.5em">'
            . htmlspecialchars($value . $unit, ENT_QUOTES, 'UTF-8') . '</output></div>';
    }

    private function addAdminAssets(): void
    {
        $wa = Factory::getApplication()->getDocument()->getWebAssetManager();

        // Live slider readout.
        $wa->addInlineScript(
            "document.addEventListener('input',function(e){var i=e.target;if(!i.closest||!i.closest('.unf-range')||i.type!=='range')return;"
            . "var o=i.closest('.unf-range').querySelector('output');if(o)o.textContent=i.value+(o.getAttribute('data-unit')||'');});"
        );

        // Collapsible panel rows. Enhances Joomla's own repeatable subform rather than replacing its layout.
        $wa->addInlineStyle(
            '.unf-admin-bar{display:flex;gap:.5rem;margin:0 0 1rem}'
            . '.unf-admin-head{align-items:center;background:none;border:0;border-bottom:1px solid var(--bs-border-color,#dee2e6);color:inherit;display:flex;flex-wrap:wrap;font-weight:600;gap:.5rem;margin:0 0 .75rem;padding:.4rem 0;text-align:start;text-decoration:none;width:100%}'
            . '.unf-admin-head:hover,.unf-admin-head:focus-visible{color:inherit;text-decoration:none}'
            . '.unf-admin-head::before{content:"\\25B8";display:inline-block;font-size:.8em;opacity:.6;transition:transform .15s}'
            . '.unf-admin-head[aria-expanded="true"]::before{transform:rotate(90deg)}'
            . '.unf-collapsed>.unf-admin-head{margin:0}'
            . '.unf-admin-pill{background:#05b5c3;border-radius:999px;color:#10181a;font-size:.72rem;font-weight:700;line-height:1.5;padding:0 .5rem}'
            . '.subform-repeatable-group.unf-collapsed>:not(.unf-admin-head):not(.btn-toolbar){display:none!important}'
            . '@media (prefers-reduced-motion: reduce){.unf-admin-head::before{transition:none}}'
        );

        $labels = json_encode([
            'panel'    => Text::_('MOD_UNFOLDER_ADMIN_PANEL'),
            'untitled' => Text::_('MOD_UNFOLDER_ADMIN_UNTITLED'),
            'collapse' => Text::_('MOD_UNFOLDER_ADMIN_COLLAPSE_ALL'),
            'expand'   => Text::_('MOD_UNFOLDER_ADMIN_EXPAND_ALL'),
            'hidden'   => Text::_('MOD_UNFOLDER_ADMIN_HIDDEN'),
            'schedule' => Text::_('MOD_UNFOLDER_ADMIN_SCHEDULED'),
            'video'    => Text::_('MOD_UNFOLDER_ADMIN_VIDEO'),
        ], JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT);

        $wa->addInlineScript(str_replace('__LABELS__', $labels, <<<'JS'
(function () {
  var T = __LABELS__;
  var bound = new WeakSet();
  function rows(sf) {
    return Array.prototype.filter.call(sf.querySelectorAll('.subform-repeatable-group'), function (r) { return r.closest('joomla-field-subform') === sf; });
  }
  function head(r) {
    for (var i = 0; i < r.children.length; i++) { if (r.children[i].classList.contains('unf-admin-head')) return r.children[i]; }
    return null;
  }
  function setCollapsed(r, c) {
    r.classList.toggle('unf-collapsed', c);
    var h = head(r);
    if (h) h.setAttribute('aria-expanded', String(!c));
  }
  function field(r, name) { return r.querySelector('[name$="[' + name + ']"]'); }
  function status(r) {
    var pills = [];
    var pub = r.querySelector('input[name$="[published]"]:checked');
    if (pub && pub.value === '0') pills.push(T.hidden);
    var up = field(r, 'publish_up'), down = field(r, 'publish_down');
    if ((up && up.value.trim()) || (down && down.value.trim())) pills.push(T.schedule);
    var vid = field(r, 'video_source');
    if (vid && vid.value && vid.value !== 'none') pills.push(T.video);
    return pills;
  }
  function refresh(sf) {
    rows(sf).forEach(function (r, i) {
      var h = head(r);
      if (h && !bound.has(h)) { h.remove(); h = null; } // a cloned header has no click handler
      if (!h) {
        h = document.createElement('button');
        h.type = 'button';
        h.className = 'unf-admin-head btn btn-link';
        h.setAttribute('aria-expanded', 'true');
        h.addEventListener('click', function () { setCollapsed(r, !r.classList.contains('unf-collapsed')); });
        bound.add(h);
        r.insertBefore(h, r.firstChild);
        var update = function () { refresh(sf); };
        r.addEventListener('input', update);
        r.addEventListener('change', update);
      }
      var label = field(r, 'label');
      var name = label && label.value.trim() ? label.value.trim() : T.untitled;
      var title = T.panel + ' ' + (i + 1) + ' · ' + name;
      var pills = status(r);
      var key = title + '|' + pills.join('|');
      if (h.dataset.key !== key) {
        h.dataset.key = key;
        h.textContent = '';
        var t = document.createElement('span');
        t.textContent = title;
        h.appendChild(t);
        pills.forEach(function (p) {
          var s = document.createElement('span');
          s.className = 'unf-admin-pill';
          s.textContent = p;
          h.appendChild(s);
        });
      }
      if (r.classList.contains('unf-collapsed') && r.querySelector('.invalid,[aria-invalid="true"]')) setCollapsed(r, false);
    });
  }
  function init(sf) {
    if (sf.dataset.unfAdmin) return;
    sf.dataset.unfAdmin = '1';
    var bar = document.createElement('div');
    bar.className = 'unf-admin-bar';
    [['collapse', true], ['expand', false]].forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn btn-sm btn-outline-secondary';
      b.textContent = T[a[0]];
      b.addEventListener('click', function () { rows(sf).forEach(function (r) { setCollapsed(r, a[1]); }); });
      bar.appendChild(b);
    });
    sf.parentNode.insertBefore(bar, sf);
    refresh(sf);
    var all = rows(sf);
    if (all.length > 1) all.forEach(function (r) { setCollapsed(r, true); });
    var t;
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { refresh(sf); }, 50); })
      .observe(sf, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'aria-invalid'] });
    document.addEventListener('invalid', function (e) {
      var r = e.target.closest && e.target.closest('.subform-repeatable-group');
      if (r && sf.contains(r)) setCollapsed(r, false);
    }, true);
  }
  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('joomla-field-subform'), function (sf) {
      var name = sf.getAttribute('name') || '';
      if (/\[panels\]$/.test(name) || sf.querySelector('input[name*="[panels]["][name$="[label]"]')) init(sf);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
JS));
    }
}
