<?php
if (!defined('ABSPATH')) {
    exit;
}
?>
<div class="<?php echo esc_attr($classes); ?>">
<?php if ($show_head) : ?>
<div class="snowy-wp-head">
    <<?php echo esc_attr($tag); ?>><?php echo esc_html($title); ?></<?php echo esc_attr($tag); ?>>
    <span class="snowy-wp-tag"><?php echo esc_html($frozen ? __('dato histórico', 'snowy-wp') : __('en vivo', 'snowy-wp')); ?></span>
</div>
<?php endif; ?>
<div class="snowy-wp-scroll"><table class="snowy-wp-table snowy-wp-estaciones" data-snowy-sortable>
    <thead><tr>
        <th scope="col" data-sort="text"><?php esc_html_e('Estación', 'snowy-wp'); ?></th>
        <?php foreach ($columns as $column) : ?>
        <th scope="col" data-sort="number"><?php echo esc_html($column['label']); ?></th>
        <?php endforeach; ?>
        <th scope="col" data-sort="text"><?php esc_html_e('Red', 'snowy-wp'); ?></th>
    </tr></thead>
    <tbody>
    <?php foreach ($stations as $s) : ?>
        <tr>
            <td><?php echo snowy_wp_station_link($s); ?><span class="snowy-wp-net-inline"><?php echo esc_html(snowy_wp_network_label($s['network'] ?? '')); ?></span></td>
            <?php foreach ($columns as $key => $column) : ?>
            <?php $value = snowy_wp_station_value($s, $key, $day); ?>
            <?php $style = (string) apply_filters('snowy_wp_station_cell_style', '', $key, $value); ?>
            <td class="<?php echo esc_attr(trim(($key === 'current' ? 'snowy-wp-val' : '') . ($style !== '' ? ' has-scale' : ''))); ?>"<?php echo $style !== '' ? ' style="' . esc_attr($style) . '"' : ''; ?> data-value="<?php echo esc_attr($value ?? ''); ?>"><span><?php echo snowy_wp_station_cell($s, $key, $value); ?></span></td>
            <?php endforeach; ?>
            <td><?php echo snowy_wp_network_badge($s['network'] ?? ''); ?></td>
        </tr>
    <?php endforeach; ?>
    </tbody>
</table></div>
<?php echo $frozen ? snowy_wp_snapshot_note($ts) : snowy_wp_credit(); ?>
</div>
