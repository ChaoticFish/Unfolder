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
use Joomla\CMS\Uri\Uri;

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

        $doc = Factory::getApplication()->getDocument();
        $wa  = $doc->getWebAssetManager();
        $doc->addScriptOptions('mod_unfolder.admin', ['root' => Uri::root()]);
        $wa->getRegistry()->addExtensionRegistryFile('mod_unfolder');
        $wa->useStyle('mod_unfolder.admin')->useScript('mod_unfolder.admin');

        $keys = [
            'PANEL', 'UNTITLED', 'COLLAPSE_ALL', 'EXPAND_ALL', 'HIDDEN', 'SCHEDULED', 'VIDEO', 'DUPLICATE', 'DUPLICATE_SHORT', 'DUPLICATE_FULL',
            'PREVIEW_OPEN', 'PREVIEW_STRIP', 'PREVIEW_PHONE', 'PREVIEW_COVER', 'PREVIEW_TITLE', 'PREVIEW_NOTE',
            'LOOP_RANGE', 'LOOP_END', 'LOOP_WHOLE', 'LOOP_BAD', 'LOOP_NOW', 'LOOP_SET_FROM', 'LOOP_SET_UNTIL', 'LOOP_TRY', 'LOOP_STOP',
            'LOOP_CHECK_YT', 'LOOP_CHECK_VIMEO', 'NEW_TAB',
        ];

        foreach ($keys as $key) {
            Text::script('MOD_UNFOLDER_ADMIN_' . $key);
        }
    }
}
