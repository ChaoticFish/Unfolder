<?php

/**
 * @package     Unfolder
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 *
 * Override-friendly: copy to templates/YOUR_TEMPLATE/html/mod_unfolder/default.php
 *
 * @var \Joomla\CMS\Application\SiteApplication $app
 * @var \stdClass                               $module
 * @var \Joomla\Registry\Registry               $params
 * @var array                                   $panels    Normalised panels, see UnfolderHelper::buildPanel()
 * @var array                                   $settings  See UnfolderHelper::getSettings()
 */

\defined('_JEXEC') or die;

use Joomla\CMS\Language\Text;

if (!$panels) {
    return;
}

$wa = $app->getDocument()->getWebAssetManager();
$wa->getRegistry()->addExtensionRegistryFile('mod_unfolder');
$wa->useStyle('mod_unfolder.style')->useScript('mod_unfolder.script');

if ($settings['customCss'] !== '') {
    $wa->addInlineStyle($settings['customCss']);
}

$e = static fn ($value): string => htmlspecialchars((string) $value, ENT_QUOTES, 'UTF-8');

/*
 * Without JavaScript the panels can't open, so a small style (inside <noscript>, so it costs nothing
 * when scripts run and nothing shifts while they load) stacks them with their text and buttons showing.
 * Added once per page, however many Unfolder modules there are.
 */
if (!\defined('MOD_UNFOLDER_NOSCRIPT')) {
    \define('MOD_UNFOLDER_NOSCRIPT', true);
    $app->getDocument()->addCustomTag('<noscript><style>'
        . '.unf .unf-track{flex-direction:column;height:auto}'
        . '.unf .unf-panel{display:flex;flex:none;flex-direction:column;justify-content:flex-end;min-height:min(30rem,var(--unf-height))}'
        . '.unf .unf-panel+.unf-panel{border-left:0;border-top:1px solid rgb(255 255 255/.18)}'
        . '.unf .unf-cover,.unf .unf-tab,.unf .unf-close,.unf .unf-controls,.unf .unf-captions,.unf .unf-progress,.unf .unf-toggle,.unf .unf-media video{display:none!important}'
        . '.unf .unf-media::after{background:linear-gradient(to top,rgb(0 0 0/calc(.78*var(--unf-overlay))),rgb(0 0 0/calc(.3*var(--unf-overlay))))!important}'
        . '.unf .unf-media img{transform:none!important}'
        . '.unf .unf-content{left:auto!important;opacity:1!important;pointer-events:auto!important;position:relative!important;top:auto!important;transform:none!important;width:100%!important}'
        . '</style></noscript>');
}

$s    = $settings;
$id   = $s['id'];
$rest = $s['start'] === 'rest';

// Portrait image below the mobile breakpoint, same width test as the JavaScript.
$mobileQuery = '(max-width: ' . ($s['breakpoint'] - 0.02) . 'px)';
$source      = static function (?array $img) use ($e, $mobileQuery): string {
    if (!$img) {
        return '';
    }

    $size = $img['width'] ? ' width="' . (int) $img['width'] . '" height="' . (int) $img['height'] . '"' : '';

    // With ShrinkRay copies the phone picks a width; phones show one panel at full width.
    if ($img['srcset'] !== '') {
        return '<source media="' . $e($mobileQuery) . '" srcset="' . $e($img['srcset']) . '" sizes="100vw"' . $size . '>';
    }

    return '<source media="' . $e($mobileQuery) . '" srcset="' . $e($img['url']) . '"' . $size . '>';
};

// srcset and sizes for an <img>, when ShrinkRay copies were found.
$srcset = static fn (array $img, string $sizes): string => $img['srcset'] !== ''
    ? ' srcset="' . $e($img['srcset']) . '" sizes="' . $e($sizes) . '"'
    : '';

// Loop From / Loop Until, read by the script.
$loopAttrs = static function (?array $video): string {
    if (!$video || (empty($video['loopStart']) && empty($video['loopEnd']))) {
        return '';
    }

    return ($video['loopStart'] ? ' data-unf-loop-start="' . (float) $video['loopStart'] . '"' : '')
        . ($video['loopEnd'] ? ' data-unf-loop-end="' . (float) $video['loopEnd'] . '"' : '');
};

$soundIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
    . '<path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>'
    . '<path class="unf-ico-on" d="M16 8.5a4 4 0 0 1 0 7M18.5 6a7.5 7.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
    . '<path class="unf-ico-off" d="M16.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>'
    . '</svg>';

$playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">'
    . '<path class="unf-ico-pause" d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/>'
    . '<path class="unf-ico-play" d="M8 5v14l11-7z" fill="currentColor"/>'
    . '</svg>';
?>
<section id="<?php echo $e($id); ?>" class="unf<?php echo $e($s['class']); ?>" aria-label="<?php echo $e($s['label']); ?>"
    data-unf-start="<?php echo $e($s['start']); ?>"
    data-unf-active="<?php echo (int) $s['active']; ?>"
    data-unf-trigger="<?php echo $e($s['trigger']); ?>"
    data-unf-mobile="<?php echo $e($s['mobile']); ?>"
    data-unf-breakpoint="<?php echo (int) $s['breakpoint']; ?>"
    data-unf-autoplay="<?php echo (int) $s['autoplay']; ?>"
    data-unf-save-data="<?php echo $s['saveData'] ? '1' : '0'; ?>"
    data-unf-l-pause="<?php echo $e(Text::_('MOD_UNFOLDER_PAUSE_ROTATION')); ?>"
    data-unf-l-play="<?php echo $e(Text::_('MOD_UNFOLDER_PLAY_ROTATION')); ?>"
    data-unf-l-sound-on="<?php echo $e(Text::_('MOD_UNFOLDER_SOUND_ON')); ?>"
    data-unf-l-sound-off="<?php echo $e(Text::_('MOD_UNFOLDER_SOUND_OFF')); ?>"
    data-unf-l-pause-video="<?php echo $e(Text::_('MOD_UNFOLDER_PAUSE_VIDEO')); ?>"
    data-unf-l-play-video="<?php echo $e(Text::_('MOD_UNFOLDER_PLAY_VIDEO')); ?>"
    data-unf-l-dots="<?php echo $e(Text::_('MOD_UNFOLDER_DOTS')); ?>"
    data-unf-l-dot="<?php echo $e(Text::_('MOD_UNFOLDER_DOT')); ?>"
    style="<?php echo $e($s['style']); ?>">
    <?php if ($rest && ($s['cover'] || $s['coverGradient'] !== '')) : ?>
        <div class="unf-cover" aria-hidden="true"<?php if ($s['coverGradient'] !== '') : ?> style="--unf-cover:<?php echo $e($s['coverGradient']); ?>"<?php endif; ?>>
            <?php if ($s['cover']) : ?>
            <?php if ($s['coverMobile']) : ?><picture><?php echo $source($s['coverMobile']); ?><?php endif; ?>
            <img src="<?php echo $e($s['cover']['url']); ?>"<?php echo $srcset($s['cover'], '100vw'); ?> alt="" decoding="async" fetchpriority="high"
                <?php if ($s['cover']['width']) : ?>width="<?php echo (int) $s['cover']['width']; ?>" height="<?php echo (int) $s['cover']['height']; ?>"<?php endif; ?>
                style="object-position:<?php echo $e($s['coverPos']); ?>">
            <?php if ($s['coverMobile']) : ?></picture><?php endif; ?>
            <?php endif; ?>
        </div>
    <?php endif; ?>
    <div class="unf-track">
        <?php foreach ($panels as $i => $p) :
            $open  = !$rest && $i === $s['active'];
            $tag   = ($s['heading'] === 'h1' && $i > 0) ? 'h2' : $s['heading'];
            $video = $p['video'];
            $file  = $video && $video['kind'] === 'file';
            $embed = $video && !$file;
            $sound = $video && !empty($video['sound']); // file videos and YouTube
            $caps  = $file && $video['captions'] !== '';
            ?>
            <div class="unf-panel<?php echo $p['contentPos'] !== 'bottom-left' ? ' unf--content-' . $e($p['contentPos']) : ''; ?><?php echo $open ? ' is-active' : ''; ?>"<?php if ($p['overlay'] !== '') : ?> style="--unf-overlay:<?php echo $e($p['overlay']); ?>"<?php endif; ?><?php if ($p['anchor'] !== '') : ?> id="<?php echo $e($p['anchor']); ?>" data-unf-anchor="<?php echo $e($p['anchor']); ?>"<?php endif; ?><?php if ($caps) : ?> data-unf-captions="<?php echo $e($video['captionsDisplay']); ?>"<?php endif; ?>>
                <div class="unf-media"<?php if ($p['gradient'] !== '') : ?> style="--unf-bg:<?php echo $e($p['gradient']); ?>"<?php endif; ?><?php if ($embed) : ?> data-unf-embed="<?php echo $e($video['kind']); ?>" data-unf-embed-id="<?php echo $e($video['id']); ?>"<?php if ($video['hash'] !== '') : ?> data-unf-embed-hash="<?php echo $e($video['hash']); ?>"<?php endif; ?><?php if (!empty($video['ytCaptions'])) : ?> data-unf-embed-cc="1"<?php endif; ?><?php endif; ?><?php echo $loopAttrs($video); ?>>
                    <?php if ($p['image']) : ?>
                        <?php if ($p['imageMobile']) : ?><picture><?php echo $source($p['imageMobile']); ?><?php endif; ?>
                        <img src="<?php echo $e($p['image']['url']); ?>"<?php echo $srcset($p['image'], $s['sizes']); ?> alt="<?php echo $e($p['alt']); ?>" decoding="async"
                            <?php echo $open ? 'fetchpriority="high"' : 'loading="lazy"'; ?>
                            <?php if ($p['image']['width']) : ?>width="<?php echo (int) $p['image']['width']; ?>" height="<?php echo (int) $p['image']['height']; ?>"<?php endif; ?>
                            style="object-position:<?php echo $e($p['position']); ?>">
                        <?php if ($p['imageMobile']) : ?></picture><?php endif; ?>
                    <?php endif; ?>
                    <?php if ($file) : ?>
                        <video muted loop playsinline preload="none" aria-hidden="true"<?php if ($p['image']) : ?> poster="<?php echo $e($p['image']['url']); ?>"<?php endif; ?>>
                            <source data-unf-src="<?php echo $e($video['src']); ?>"<?php if ($video['type'] !== '') : ?> type="<?php echo $e($video['type']); ?>"<?php endif; ?>>
                            <?php if ($caps) : ?>
                                <track kind="captions" data-unf-src="<?php echo $e($video['captions']); ?>" srclang="<?php echo $e($video['captionsLang']); ?>" label="<?php echo $e(Text::_('MOD_UNFOLDER_CAPTIONS')); ?>">
                            <?php endif; ?>
                        </video>
                    <?php endif; ?>
                </div>
                <button class="unf-tab" type="button" id="<?php echo $e($id . '-t' . $i); ?>" aria-controls="<?php echo $e($id . '-c' . $i); ?>" aria-expanded="<?php echo $open ? 'true' : 'false'; ?>" aria-label="<?php echo $e($p['label']); ?>">
                    <span class="unf-label"><?php echo $e($p['label']); ?></span>
                    <span class="unf-teaser">
                        <?php if ($p['kicker'] !== '') : ?><span class="unf-teaser-kicker"><?php echo $e($p['kicker']); ?></span><?php endif; ?>
                        <span class="unf-teaser-title"><?php echo $e($p['label']); ?></span>
                        <span class="unf-plus" aria-hidden="true"></span>
                    </span>
                </button>
                <?php if ($rest) : ?>
                    <button class="unf-close" type="button" aria-label="<?php echo $e(Text::sprintf('MOD_UNFOLDER_CLOSE', $p['label'])); ?>"></button>
                <?php endif; ?>
                <?php if ($video) : ?>
                    <div class="unf-controls">
                        <button class="unf-playback" type="button" aria-label="<?php echo $e(Text::_('MOD_UNFOLDER_PAUSE_VIDEO')); ?>"><?php echo $playIcon; ?></button>
                        <?php if ($sound) : ?>
                            <button class="unf-sound" type="button" aria-label="<?php echo $e(Text::_('MOD_UNFOLDER_SOUND_ON')); ?>"><?php echo $soundIcon; ?></button>
                        <?php endif; ?>
                    </div>
                <?php endif; ?>
                <?php if ($caps) : ?>
                    <div class="unf-captions" aria-hidden="true" hidden></div>
                <?php endif; ?>
                <div class="unf-content" id="<?php echo $e($id . '-c' . $i); ?>" role="region" aria-labelledby="<?php echo $e($id . '-t' . $i); ?>">
                    <?php if ($p['kicker'] !== '') : ?>
                        <p class="unf-kicker"><?php echo $e($p['kicker']); ?></p>
                    <?php endif; ?>
                    <<?php echo $tag; ?> class="unf-title"><?php echo $e($p['title']); ?></<?php echo $tag; ?>>
                    <?php if ($p['text'] !== '') : ?>
                        <p class="unf-text"><?php echo nl2br($p['text']); ?></p>
                    <?php endif; ?>
                    <?php if ($p['buttons']) : ?>
                        <div class="unf-actions">
                            <?php foreach ($p['buttons'] as $b) : ?>
                                <a class="unf-btn<?php echo $b['ghost'] ? ' unf-btn--ghost' : ''; ?>" href="<?php echo $e($b['href']); ?>"<?php echo $b['newtab'] ? ' target="_blank" rel="noopener"' : ''; ?>><?php echo $e($b['text']); ?></a>
                            <?php endforeach; ?>
                        </div>
                    <?php endif; ?>
                </div>
                <span class="unf-progress" aria-hidden="true"></span>
            </div>
        <?php endforeach; ?>
    </div>
    <button class="unf-toggle" type="button" hidden></button>
</section>
