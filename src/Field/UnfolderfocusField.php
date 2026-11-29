<?php

/**
 * @package     Unfolder
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace ChaoticFishDesign\Module\Unfolder\Site\Field;

\defined('_JEXEC') or die;

use Joomla\CMS\Form\FormField;
use Joomla\CMS\Language\Text;
use Joomla\CMS\Uri\Uri;

/**
 * Focus point: click the image to choose the spot that stays in view when the panel crops it.
 *
 * Usage: <field type="unfolderfocus" source="image" default="center" />
 * "source" names the media field in the same panel row (or the same form) whose image is shown.
 * Stores "x% y%" (e.g. "30% 70%"); the named positions from 1.0 (center, left top, ...) still work,
 * and can be typed into the box.
 */
class UnfolderfocusField extends FormField
{
    protected $type = 'Unfolderfocus';

    private const NAMED = ['center', 'top', 'bottom', 'left', 'right', 'left top', 'right top', 'left bottom', 'right bottom'];

    protected function getInput(): string
    {
        AdminAssets::load();

        $e      = static fn ($v): string => htmlspecialchars((string) $v, ENT_QUOTES, 'UTF-8');
        $value  = ($this->value === null || $this->value === '') ? (string) ($this->element['default'] ?? 'center') : (string) $this->value;
        $source = preg_replace('/[^a-z0-9_]/i', '', (string) ($this->element['source'] ?? 'image'));
        $list   = $this->id . '_named';
        $hint   = $this->id . '_hint';

        $options = '';

        foreach (self::NAMED as $named) {
            $options .= '<option value="' . $e($named) . '"></option>';
        }

        return '<div class="unf-focus" data-source="' . $e($source) . '" data-root="' . $e(Uri::root()) . '">'
            . '<div class="unf-focus-pad" hidden aria-hidden="true"><img alt=""></div>'
            . '<p class="unf-focus-none">' . Text::_('MOD_UNFOLDER_FOCUS_NONE') . '</p>'
            . '<div class="unf-focus-row">'
            . '<input type="text" class="unf-focus-input form-control" name="' . $e($this->name) . '" id="' . $e($this->id) . '" value="' . $e($value) . '"'
            . ' list="' . $e($list) . '" maxlength="24" autocomplete="off" spellcheck="false" aria-describedby="' . $e($hint) . '">'
            . '<button type="button" class="unf-focus-reset btn btn-outline-secondary">' . Text::_('MOD_UNFOLDER_FOCUS_RESET') . '</button>'
            . '</div>'
            . '<datalist id="' . $e($list) . '">' . $options . '</datalist>'
            . '<small class="form-text unf-focus-hint" id="' . $e($hint) . '">' . Text::_('MOD_UNFOLDER_FOCUS_HINT') . '</small>'
            . '</div>';
    }
}
