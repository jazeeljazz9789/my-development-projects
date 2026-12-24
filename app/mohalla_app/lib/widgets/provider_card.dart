import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/category_model.dart';
import '../../core/network/api_client.dart';
import '../../repositories/provider_repository.dart';

class ProviderCard extends StatefulWidget {
  final ProviderModel provider;
  final CategoryModel? category;
  final VoidCallback onTap;
  final ValueChanged<bool>? onSavedChanged;

  const ProviderCard({
    super.key,
    required this.provider,
    this.category,
    required this.onTap,
    this.onSavedChanged,
  });

  @override
  State<ProviderCard> createState() => _ProviderCardState();
}

class _ProviderCardState extends State<ProviderCard> {
  bool _isHovered = false;
  late bool _isSaved;
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);

  @override
  void initState() {
    super.initState();
    _isSaved = widget.provider.isSaved;
  }

  @override
  void didUpdateWidget(ProviderCard oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.provider.isSaved != widget.provider.isSaved) {
      _isSaved = widget.provider.isSaved;
    }
  }

  void _toggleSaved() async {
    final previousState = _isSaved;
    final newState = !_isSaved;
    setState(() => _isSaved = newState);
    widget.onSavedChanged?.call(newState);

    try {
      if (newState) {
        await _providerRepository.saveProvider(widget.provider.id);
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Saved to favorites'),
              duration: Duration(seconds: 2),
            ),
          );
        }
      } else {
        await _providerRepository.removeSavedProvider(widget.provider.id);
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(
              content: Text('Removed from favorites'),
              duration: Duration(seconds: 2),
            ),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isSaved = previousState);
        widget.onSavedChanged?.call(previousState);
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to update saved status.')),
        );
      }
    }
  }

  String _shortenAddress(String loc) {
    final parts = loc.split(',');
    if (parts.length > 2) {
      return '${parts[0].trim()}, ${parts[1].trim()}';
    }
    return loc.trim();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: widget.onTap,
      child: MouseRegion(
        onEnter: (_) => setState(() => _isHovered = true),
        onExit: (_) => setState(() => _isHovered = false),
        child: AnimatedContainer(
          duration: const Duration(milliseconds: 200),
          curve: Curves.easeOutCubic,
          margin: const EdgeInsets.only(bottom: 16),
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(
              color: _isHovered
                  ? AppColors.deepTeal.withOpacity(0.5)
                  : AppColors.border,
              width: 1,
            ),
            boxShadow: _isHovered
                ? [
                    BoxShadow(
                        color: AppColors.deepTeal.withOpacity(0.08),
                        blurRadius: 20,
                        offset: const Offset(0, 10))
                  ]
                : [
                    const BoxShadow(
                        color: Color(0x04000000),
                        blurRadius: 10,
                        offset: Offset(0, 4))
                  ],
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Avatar
              Container(
                width: 68,
                height: 68,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  color: AppColors.deepTeal.withOpacity(0.1),
                  border: Border.all(
                      color: AppColors.deepTeal.withOpacity(0.2), width: 1),
                ),
                child: Center(
                  child: Text(
                    widget.provider.name.isNotEmpty
                        ? widget.provider.name[0].toUpperCase()
                        : 'P',
                    style: AppTextStyles.headingMedium
                        .copyWith(color: AppColors.deepTeal, fontSize: 24),
                  ),
                ),
              ),
              const SizedBox(width: 16),

              // Info
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      crossAxisAlignment: CrossAxisAlignment.center,
                      children: [
                        Flexible(
                          child: Text(
                            widget.provider.name,
                            style: AppTextStyles.headingSmall.copyWith(
                              fontSize: 16,
                              color: AppColors.textPrimary,
                            ),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                        if (widget.provider.isVerified)
                          Padding(
                            padding: const EdgeInsets.only(left: 6.0),
                            child: Container(
                              padding: const EdgeInsets.all(2),
                              decoration: const BoxDecoration(
                                color: AppColors.success,
                                shape: BoxShape.circle,
                              ),
                              child: const Icon(Icons.check,
                                  size: 10, color: Colors.white),
                            ),
                          ),
                        const Spacer(),
                        GestureDetector(
                          behavior: HitTestBehavior.opaque,
                          onTap: _toggleSaved,
                          child: Padding(
                            padding: const EdgeInsets.all(8.0),
                            child: Icon(
                              _isSaved ? Icons.favorite : Icons.favorite_border,
                              color: _isSaved
                                  ? AppColors.warmCoral
                                  : AppColors.textHint,
                              size: 22,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 4),
                    Text(
                      widget.category?.name ?? 'Local Service',
                      style: AppTextStyles.bodyMedium
                          .copyWith(color: AppColors.textSecondary),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 6),
                    Row(
                      children: [
                        if (widget.provider.reviewCount > 0) ...[
                          const Icon(Icons.star_rounded,
                              color: AppColors.warmMarigold, size: 16),
                          const SizedBox(width: 4),
                          Text(
                            widget.provider.rating.toStringAsFixed(1),
                            style: AppTextStyles.label.copyWith(
                              color: AppColors.textPrimary,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                          Text(
                            ' (${widget.provider.reviewCount})',
                            style: AppTextStyles.caption
                                .copyWith(color: AppColors.textSecondary),
                          ),
                        ] else ...[
                          Text(
                            'No ratings yet',
                            style: AppTextStyles.caption.copyWith(
                                color: AppColors.textSecondary,
                                fontStyle: FontStyle.italic),
                          ),
                        ],
                        const SizedBox(width: 16),
                        Icon(Icons.location_on_outlined,
                            color: AppColors.textHint, size: 14),
                        const SizedBox(width: 4),
                        Flexible(
                          child: Text(
                            widget.provider.location != null &&
                                    widget.provider.location!.isNotEmpty
                                ? (widget.provider.distance > 0
                                    ? '${widget.provider.distance.toStringAsFixed(1)} km · ${_shortenAddress(widget.provider.location!)}'
                                    : _shortenAddress(
                                        widget.provider.location!))
                                : '${widget.provider.distance.toStringAsFixed(1)} km',
                            style: AppTextStyles.caption
                                .copyWith(color: AppColors.textSecondary),
                            maxLines: 1,
                            overflow: TextOverflow.ellipsis,
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 8),
                    Text(
                      'From ₹${widget.provider.startingPrice}',
                      style: AppTextStyles.label.copyWith(
                        color: AppColors.textPrimary,
                        fontWeight: FontWeight.w700,
                        fontSize: 14,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
