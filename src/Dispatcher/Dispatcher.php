<?php

/**
 * @package     Unfolder
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace ChaoticFishDesign\Module\Unfolder\Site\Dispatcher;

\defined('_JEXEC') or die;

use Joomla\CMS\Dispatcher\AbstractModuleDispatcher;
use Joomla\CMS\Helper\HelperFactoryAwareInterface;
use Joomla\CMS\Helper\HelperFactoryAwareTrait;

/**
 * Collects panel data and settings for the layout.
 *
 * Panels are gathered by the helper in one normalised format, so a future
 * content source (e.g. articles) only needs to produce the same array shape.
 */
class Dispatcher extends AbstractModuleDispatcher implements HelperFactoryAwareInterface
{
    use HelperFactoryAwareTrait;

    protected function getLayoutData(): array
    {
        $data   = parent::getLayoutData();
        $helper = $this->getHelperFactory()->getHelper('UnfolderHelper');

        $data['panels']   = $helper->getPanels($data['params']);
        $data['settings'] = $helper->getSettings($data['params'], $data['panels'], $data['module']);

        return $data;
    }
}
