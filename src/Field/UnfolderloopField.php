<?php

/**
 * @package     Unfolder
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace ChaoticFishDesign\Module\Unfolder\Site\Field;

\defined('_JEXEC') or die;

use Joomla\CMS\Form\FormField;

/**
 * Loop helper, shown under Loop From / Loop Until. Saves nothing itself.
 *
 * For media library and direct-URL videos the admin script adds a small player with
 * "Set Loop From here" / "Set Loop Until here" and "Play the loop". For YouTube and Vimeo
 * it adds a link that opens the video at Loop From. Every source gets a one-line summary.
 *
 * Usage: <field name="loop_helper" type="unfolderloop" hiddenLabel="true" />
 */
class UnfolderloopField extends FormField
{
    protected $type = 'Unfolderloop';

    protected function getInput(): string
    {
        AdminAssets::load();

        return '<div class="unf-loop"></div>';
    }
}
