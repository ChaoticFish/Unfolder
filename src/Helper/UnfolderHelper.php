<?php

/**
 * @package     Unfolder
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace ChaoticFishDesign\Module\Unfolder\Site\Helper;

\defined('_JEXEC') or die;

use Joomla\CMS\Factory;
use Joomla\CMS\Filter\InputFilter;
use Joomla\CMS\HTML\HTMLHelper;
use Joomla\CMS\Router\Route;
use Joomla\CMS\Uri\Uri;
use Joomla\Registry\Registry;

/**
 * Turns module params into a normalised panel list and layout settings.
 *
 * Every panel source returns the same array shape (see buildPanel()), so the
 * layout, CSS and JS never need to know where a panel came from.
 */
class UnfolderHelper
{
    public const MAX_PANELS = 7;

    private const POSITIONS = [
        'center', 'top', 'bottom', 'left', 'right',
        'left top', 'right top', 'left bottom', 'right bottom',
    ];

    private const VIDEO_TYPES = [
        'mp4'  => 'video/mp4',
        'm4v'  => 'video/mp4',
        'webm' => 'video/webm',
        'ogv'  => 'video/ogg',
    ];

    /**
     * Panels entered manually in the module's panel list.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getPanels(Registry $params): array
    {
        $rows = $params->get('panels', []);

        if (\is_object($rows)) {
            $rows = get_object_vars($rows);
        }

        if (!\is_array($rows)) {
            return [];
        }

        $panels  = [];
        $anchors = [];

        foreach ($rows as $row) {
            $panel = $this->buildPanel(new Registry($row));

            if ($panel !== null) {
                // Link names must be unique; later duplicates are dropped.
                if ($panel['anchor'] !== '' && isset($anchors[$panel['anchor']])) {
                    $panel['anchor'] = '';
                }

                $anchors[$panel['anchor']] = true;
                $panels[]                  = $panel;
            }

            if (\count($panels) >= self::MAX_PANELS) {
                break;
            }
        }

        return $panels;
    }

    /**
     * Layout settings, CSS custom properties and data attributes.
     *
     * @param  array<int, array<string, mixed>>  $panels
     *
     * @return array<string, mixed>
     */
    public function getSettings(Registry $params, array $panels, object $module): array
    {
        $count = max(1, \count($panels));
        $start = $this->oneOf((string) $params->get('start', 'rest'), ['rest', 'first'], 'rest');

        $maxHeight = max(0, (int) $params->get('max_height', 760));
        $height    = $this->clamp((int) $params->get('height', 88), 40, 100) . 'svh';
        $height    = $maxHeight > 0 ? 'min(' . $height . ',' . $maxHeight . 'px)' : $height;

        $vars = [
            '--unf-accent'       => $this->color((string) $params->get('accent', ''), '#f2c14e'),
            '--unf-count'        => (string) $count,
            '--unf-height'       => $height,
            '--unf-label-case'   => $this->oneOf((string) $params->get('label_case', 'uppercase'), ['uppercase', 'none'], 'uppercase'),
            '--unf-mobile-open'  => $this->clamp((int) $params->get('mobile_open', 72), 40, 95) . 'svh',
            '--unf-duration'     => ['snappy' => '.4s', 'normal' => '.6s', 'relaxed' => '.9s'][$this->oneOf((string) $params->get('speed', 'normal'), ['snappy', 'normal', 'relaxed'], 'normal')],
            '--unf-open'         => (string) ($this->clamp((int) $params->get('open_width', 70), 50, 85) / 100),
            '--unf-overlay'      => (string) ($this->clamp((int) $params->get('overlay', 100), 0, 150) / 100),
            '--unf-radius'       => $this->clamp((int) $params->get('radius', 0), 0, 64) . 'px',
            '--unf-strip-min'    => $this->clamp((int) $params->get('strip_min', 56), 40, 120) . 'px',
            '--unf-text'         => $this->color((string) $params->get('text_color', ''), '#ffffff'),
            '--unf-title-weight' => $this->oneOf((string) $params->get('title_weight', '300'), ['300', '400', '600', '700'], '300'),
        ];

        $style = '';

        foreach ($vars as $name => $value) {
            $style .= $name . ':' . $value . ';';
        }

        $cover         = null;
        $coverMobile   = null;
        $coverGradient = '';

        // Cover fallback order: cover image, cover gradient, first panel's image, first panel's gradient.
        if ($start === 'rest') {
            $cover         = $this->media((string) $params->get('cover', ''));
            $coverMobile   = $this->media((string) $params->get('cover_mobile', ''));
            $coverGradient = $this->gradient($params, 'cover_');

            if ($cover === null && $coverMobile !== null) {
                $cover       = $coverMobile;
                $coverMobile = null;
            }

            if ($cover === null && $coverGradient === '') {
                $cover         = $panels[0]['image'] ?? null;
                $coverMobile   = $panels[0]['imageMobile'] ?? null;
                $coverGradient = $cover === null ? (string) ($panels[0]['gradient'] ?? '') : '';
            }
        }

        $suffix   = trim(preg_replace('/[^A-Za-z0-9_\- ]/', '', (string) $params->get('moduleclass_sfx', '')));
        $position = $this->oneOf((string) $params->get('content_position', 'bottom-left'), ['bottom-left', 'bottom-center', 'center'], 'bottom-left');

        // Custom CSS comes from an admin-only field. Removing "<" means it can never close
        // the <style> element and inject markup, whatever the author's Text Filter permissions.
        $customCss = trim(str_replace('<', '', (string) $params->get('custom_css', '')));

        return [
            'id'         => 'unf' . (int) $module->id,
            'label'      => (string) $module->title,
            'class'      => ($position !== 'bottom-left' ? ' unf--content-' . $position : '') . ($suffix !== '' ? ' ' . $suffix : ''),
            'start'      => $start,
            'active'     => $this->clamp((int) $params->get('active', 1), 1, $count) - 1,
            'trigger'    => $this->oneOf((string) $params->get('trigger', 'click'), ['click', 'hover'], 'click'),
            'autoplay'   => $start === 'first' ? $this->clamp((int) $params->get('autoplay', 0), 0, 30) * 1000 : 0,
            'mobile'     => $this->oneOf((string) $params->get('mobile_layout', 'stack'), ['stack', 'swipe'], 'stack'),
            'breakpoint' => $this->clamp((int) $params->get('breakpoint', 768), 320, 1600),
            'heading'    => $this->oneOf((string) $params->get('heading', 'h2'), ['h1', 'h2', 'h3'], 'h2'),
            'cover'      => $cover,
            'coverGradient' => $coverGradient,
            'coverMobile' => $coverMobile,
            'customCss'  => $customCss,
            'coverPos'   => $this->oneOf((string) $params->get('cover_position', 'center'), self::POSITIONS, 'center'),
            'style'      => $style,
        ];
    }

    /**
     * The one shape every panel source must return.
     *
     * @return array<string, mixed>|null
     */
    private function buildPanel(Registry $p): ?array
    {
        if (!(int) $p->get('published', 1)) {
            return null;
        }

        $label = trim((string) $p->get('label', ''));

        if ($label === '') {
            return null;
        }

        if (!$this->inSchedule((string) $p->get('publish_up', ''), (string) $p->get('publish_down', ''))) {
            return null;
        }

        $image       = $this->media((string) $p->get('image', ''));
        $imageMobile = $this->media((string) $p->get('image_mobile', ''));
        $title       = trim((string) $p->get('title', ''));

        // A mobile image on its own becomes the panel's only image.
        if ($image === null && $imageMobile !== null) {
            $image       = $imageMobile;
            $imageMobile = null;
        }

        $anchor = trim(preg_replace('/[^a-z0-9]+/', '-', strtolower((string) $p->get('anchor', ''))), '-');

        $filter = InputFilter::getInstance(['a', 'b', 'br', 'em', 'i', 'strong'], ['href', 'rel', 'target']);

        return [
            'label'    => $label,
            'anchor'   => substr($anchor, 0, 40),
            'kicker'   => trim((string) $p->get('kicker', '')),
            'title'    => $title !== '' ? $title : $label,
            'text'     => trim($filter->clean((string) $p->get('text', ''), 'html')),
            'image'    => $image,
            'imageMobile' => $imageMobile,
            'alt'      => (int) $p->get('image_decorative', 0) ? '' : trim((string) $p->get('image_alt', '')),
            'position' => $this->oneOf((string) $p->get('image_position', 'center'), self::POSITIONS, 'center'),
            'gradient' => $this->gradient($p),
            'video'    => $this->video($p),
            'buttons'  => array_values(array_filter([$this->button($p, 1), $this->button($p, 2)])),
        ];
    }

    /**
     * Dates are stored in UTC (the calendar fields use filter="user_utc").
     * Unparseable values are ignored rather than hiding the panel.
     */
    private function inSchedule(string $up, string $down): bool
    {
        $now = Factory::getDate()->toUnix();

        foreach ([[$up, 1], [$down, -1]] as [$value, $direction]) {
            $value = trim($value);

            if ($value === '' || str_starts_with($value, '0000-00-00')) {
                continue;
            }

            try {
                $time = Factory::getDate($value)->toUnix();
            } catch (\Throwable $e) {
                continue;
            }

            // Not started yet, or already ended.
            if (($direction === 1 && $time > $now) || ($direction === -1 && $time <= $now)) {
                return false;
            }
        }

        return true;
    }

    /**
     * Builds a CSS gradient from validated hex colours only, so nothing but
     * the gradient itself can reach the style attribute.
     */
    private function gradient(Registry $p, string $prefix = ''): string
    {
        if (!(int) $p->get($prefix . 'gradient', 0)) {
            return '';
        }

        $start  = $this->color((string) $p->get($prefix . 'grad_c1', ''), '');
        $middle = $this->color((string) $p->get($prefix . 'grad_c3', ''), '');
        $end    = $this->color((string) $p->get($prefix . 'grad_c2', ''), '');

        if ($start === '' || $end === '') {
            return '';
        }

        $stops = implode(',', array_filter([$start, $middle, $end]));

        if ((string) $p->get($prefix . 'grad_type', 'linear') === 'radial') {
            return 'radial-gradient(circle at center,' . $stops . ')';
        }

        return 'linear-gradient(' . $this->clamp((int) $p->get($prefix . 'grad_angle', 160), 0, 360) . 'deg,' . $stops . ')';
    }

    /**
     * @return array<string, mixed>|null
     */
    private function video(Registry $p): ?array
    {
        $source = (string) $p->get('video_source', 'none');

        switch ($source) {
            case 'media':
            case 'url':
                if ($source === 'media') {
                    $file = $this->media((string) $p->get('video_file', ''));
                    $src  = $file['url'] ?? '';
                } else {
                    $src = trim((string) $p->get('video_url', ''));

                    // Remote files must be HTTPS: browsers block http:// media on https:// pages.
                    if (!preg_match('~^https://~i', $src)) {
                        $src = '';
                    }
                }

                if ($src === '') {
                    return null;
                }

                $ext      = strtolower(pathinfo((string) parse_url($src, PHP_URL_PATH), PATHINFO_EXTENSION));
                $captions = $this->captionsUrl((string) $p->get('captions', ''));
                $lang     = trim((string) $p->get('captions_lang', 'en'));

                return [
                    'kind'            => 'file',
                    'src'             => $src,
                    'type'            => self::VIDEO_TYPES[$ext] ?? '',
                    'sound'           => (bool) (int) $p->get('sound', 0),
                    'captions'        => $captions,
                    'captionsLang'    => preg_match('/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})*$/', $lang) ? $lang : 'en',
                    'captionsDisplay' => $this->oneOf((string) $p->get('captions_display', 'sound'), ['sound', 'always'], 'sound'),
                ];

            case 'youtube':
                $id = $this->youTubeId((string) $p->get('video_embed', ''));

                return $id !== null ? [
                    'kind'       => 'youtube',
                    'id'         => $id,
                    'hash'       => '',
                    'sound'      => (bool) (int) $p->get('sound', 0),
                    'ytCaptions' => (bool) (int) $p->get('yt_captions', 0),
                ] : null;

            case 'vimeo':
                $vimeo = $this->vimeoId((string) $p->get('video_embed', ''));

                return $vimeo !== null ? ['kind' => 'vimeo', 'id' => $vimeo[0], 'hash' => $vimeo[1]] : null;
        }

        return null;
    }

    private function youTubeId(string $url): ?string
    {
        $url = trim($url);

        if (preg_match('/^[\w-]{11}$/', $url)) {
            return $url;
        }

        $pattern = '~(?:youtu\.be/|youtube(?:-nocookie)?\.com/(?:watch\?(?:[^#]*&)?v=|embed/|shorts/|live/|v/))([\w-]{11})~i';

        return preg_match($pattern, $url, $m) ? $m[1] : null;
    }

    /**
     * Returns [id, hash]. Handles vimeo.com/ID, vimeo.com/ID/HASH,
     * player.vimeo.com/video/ID?h=HASH and showcase links (?video=ID).
     *
     * @return array{0: string, 1: string}|null
     */
    private function vimeoId(string $url): ?array
    {
        $url = trim($url);

        if (preg_match('/^\d+$/', $url)) {
            return [$url, ''];
        }

        if (!preg_match('~vimeo\.com/~i', $url)) {
            return null;
        }

        parse_str((string) parse_url($url, PHP_URL_QUERY), $query);

        $hash = isset($query['h']) && \is_string($query['h']) && preg_match('/^[a-f0-9]+$/i', $query['h']) ? $query['h'] : '';

        if (isset($query['video']) && \is_string($query['video']) && preg_match('/^\d+$/', $query['video'])) {
            return [$query['video'], $hash];
        }

        if (preg_match('~vimeo\.com/(?:video/|channels/[\w-]+/|groups/[\w-]+/videos/)?(\d+)(?:/([a-f0-9]+))?~i', $url, $m)) {
            return [$m[1], $hash !== '' ? $hash : ($m[2] ?? '')];
        }

        return null;
    }

    /**
     * @return array{text: string, href: string, newtab: bool, ghost: bool}|null
     */
    private function button(Registry $p, int $n): ?array
    {
        $text = trim((string) $p->get('btn' . $n . '_text', ''));

        if ($text === '') {
            return null;
        }

        if ((string) $p->get('btn' . $n . '_type', 'menu') === 'menu') {
            $itemId = (int) $p->get('btn' . $n . '_menu', 0);
            $href   = $itemId > 0 ? Route::_('index.php?Itemid=' . $itemId) : '';
        } else {
            $href = $this->safeLink((string) $p->get('btn' . $n . '_url', ''));
        }

        if ($href === '') {
            return null;
        }

        return [
            'text'   => $text,
            'href'   => $href,
            'newtab' => (bool) (int) $p->get('btn' . $n . '_newtab', 0),
            'ghost'  => $n === 2,
        ];
    }

    /**
     * Media field value -> absolute URL plus intrinsic size when known.
     *
     * @return array{url: string, width: int, height: int}|null
     */
    private function media(string $value): ?array
    {
        $value = trim($value);

        if ($value === '') {
            return null;
        }

        $clean = HTMLHelper::cleanImageURL($value);
        $url   = $this->absolute((string) $clean->url);

        return [
            'url'    => $url,
            'width'  => (int) ($clean->attributes['width'] ?? 0),
            'height' => (int) ($clean->attributes['height'] ?? 0),
        ];
    }

    private function captionsUrl(string $url): string
    {
        $url = trim($url);

        if ($url === '' || preg_match('~^(?!https://)[a-z][a-z0-9+.\-]*:~i', $url)) {
            return '';
        }

        return $this->absolute($url);
    }

    private function safeLink(string $url): string
    {
        $url = trim($url);

        if ($url === '') {
            return '';
        }

        // Allow relative links, anchors, http(s), mailto and tel. Block javascript:, data:, etc.
        if (preg_match('~^([a-z][a-z0-9+.\-]*):~i', $url, $m) && !\in_array(strtolower($m[1]), ['http', 'https', 'mailto', 'tel'], true)) {
            return '';
        }

        return $url;
    }

    private function absolute(string $url): string
    {
        if ($url === '' || preg_match('~^(https?:)?//~i', $url) || str_starts_with($url, '/')) {
            return $url;
        }

        return Uri::root(true) . '/' . ltrim($url, '/');
    }

    private function color(string $value, string $fallback): string
    {
        return preg_match('/^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i', trim($value)) ? trim($value) : $fallback;
    }

    /**
     * @param  string[]  $allowed
     */
    private function oneOf(string $value, array $allowed, string $fallback): string
    {
        return \in_array($value, $allowed, true) ? $value : $fallback;
    }

    private function clamp(int $value, int $min, int $max): int
    {
        return max($min, min($max, $value));
    }
}
