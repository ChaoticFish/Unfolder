<?php

/**
 * @package     Unfolder
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace ChaoticFishDesign\Module\Unfolder\Site\Field;

\defined('_JEXEC') or die;

use Joomla\CMS\Factory;
use Joomla\CMS\Language\Text;

/**
 * Loads the edit-screen helpers (media/js/unfolder-admin.js and its stylesheet) once,
 * from whichever Unfolder field is drawn first.
 */
final class AdminAssets
{
    private static bool $done = false;

    public static function load(): void
    {
        if (self::$done) {
            return;
        }

        self::$done = true;

        $wa = Factory::getApplication()->getDocument()->getWebAssetManager();
        $wa->getRegistry()->addExtensionRegistryFile('mod_unfolder');
        $wa->useStyle('mod_unfolder.admin')->useScript('mod_unfolder.admin');

        foreach (['PANEL', 'UNTITLED', 'COLLAPSE_ALL', 'EXPAND_ALL', 'HIDDEN', 'SCHEDULED', 'VIDEO', 'DUPLICATE', 'DUPLICATE_FULL'] as $key) {
            Text::script('MOD_UNFOLDER_ADMIN_' . $key);
        }
    }
}
