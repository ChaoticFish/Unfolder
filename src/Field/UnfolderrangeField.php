<?php

/**
 * @package     Unfolder
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace ChaoticFishDesign\Module\Unfolder\Site\Field;

\defined('_JEXEC') or die;

use Joomla\CMS\Form\Field\RangeField;

/**
 * Range slider with a live value readout, e.g. "70%".
 *
 * Usage: <field type="unfolderrange" min="50" max="85" step="5" unit="%" />
 *
 * Because this field is always on the Unfolder edit screen, it also loads the
 * admin-only helpers once (see AdminAssets).
 */
class UnfolderrangeField extends RangeField
{
    protected function getInput(): string
    {
        AdminAssets::load();

        $input = parent::getInput();
        $unit  = (string) ($this->element['unit'] ?? '');
        $value = ($this->value === null || $this->value === '') ? (string) $this->element['default'] : (string) $this->value;

        return '<div class="unf-range d-flex align-items-center gap-3">' . $input
            . '<output class="badge bg-secondary" for="' . htmlspecialchars($this->id, ENT_QUOTES, 'UTF-8') . '"'
            . ' data-unit="' . htmlspecialchars($unit, ENT_QUOTES, 'UTF-8') . '" style="min-width:4.5em">'
            . htmlspecialchars($value . $unit, ENT_QUOTES, 'UTF-8') . '</output></div>';
    }
}
