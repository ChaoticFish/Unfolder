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

/**
 * Range slider with a live value readout, e.g. "70%".
 *
 * Usage: <field type="unfolderrange" min="50" max="85" step="5" unit="%" />
 */
class UnfolderrangeField extends RangeField
{
    private static bool $scriptAdded = false;

    protected function getInput(): string
    {
        $input = parent::getInput();
        $unit  = (string) ($this->element['unit'] ?? '');
        $value = ($this->value === null || $this->value === '') ? (string) $this->element['default'] : (string) $this->value;

        if (!self::$scriptAdded) {
            self::$scriptAdded = true;
            Factory::getApplication()->getDocument()->getWebAssetManager()->addInlineScript(
                "document.addEventListener('input',function(e){var i=e.target;if(!i.closest||!i.closest('.unf-range')||i.type!=='range')return;"
                . "var o=i.closest('.unf-range').querySelector('output');if(o)o.textContent=i.value+(o.getAttribute('data-unit')||'');});"
            );
        }

        return '<div class="unf-range d-flex align-items-center gap-3">' . $input
            . '<output class="badge bg-secondary" for="' . htmlspecialchars($this->id, ENT_QUOTES, 'UTF-8') . '"'
            . ' data-unit="' . htmlspecialchars($unit, ENT_QUOTES, 'UTF-8') . '" style="min-width:4.5em">'
            . htmlspecialchars($value . $unit, ENT_QUOTES, 'UTF-8') . '</output></div>';
    }
}
