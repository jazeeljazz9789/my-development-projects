import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/category_model.dart';
import '../../models/service_model.dart';
import '../../repositories/provider_repository.dart';
import '../../core/network/api_client.dart';
import 'package:url_launcher/url_launcher.dart';

class ProviderProfileScreen extends StatefulWidget {
  final ProviderModel provider;
  final CategoryModel? category;

  const ProviderProfileScreen(
      {super.key, required this.provider, this.category});

  @override
  State<ProviderProfileScreen> createState() => _ProviderProfileScreenState();
}

class _ProviderProfileScreenState extends State<ProviderProfileScreen> {
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  late bool _isSaved;
  bool _isSaving = false;

  @override
  void initState() {
    super.initState();
    _isSaved = widget.provider.isSaved;
    _checkSavedStatus();
  }

  Future<void> _checkSavedStatus() async {
    try {
      final fresh =
          await _providerRepository.getProviderById(widget.provider.id);
      if (fresh != null && mounted) {
        setState(() {
          _isSaved = fresh.isSaved;
        });
      }
    } catch (_) {}
  }

  Future<void> _toggleSaved() async {
    if (_isSaving) return;
    _isSaving = true;
    final previousState = _isSaved;
    final newState = !_isSaved;
    setState(() => _isSaved = newState);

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
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Failed to update saved status.')),
        );
      }
    } finally {
      _isSaving = false;
    }
  }

  @override
  Widget build(BuildContext context) {
    final provider = widget.provider;
    final category = widget.category;
    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) {
        if (didPop) return;
        Navigator.pop(context, _isSaved);
      },
      child: Scaffold(
        backgroundColor: AppColors.background,
        body: Stack(
          children: [
            SingleChildScrollView(
              padding:
                  const EdgeInsets.only(bottom: 100), // Space for sticky CTA
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Top Hero Area
                  Stack(
                    children: [
                      Container(
                        width: double.infinity,
                        height: 260,
                        decoration: BoxDecoration(
                          color: AppColors.softSurface,
                        ),
                        child: const Center(
                            child: Icon(Icons.storefront_rounded,
                                size: 80, color: AppColors.deepTeal)),
                      ),
                      Positioned(
                        top: 48,
                        left: 16,
                        right: 16,
                        child: Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            _buildIconButton(Icons.arrow_back_ios_new_rounded,
                                () => Navigator.pop(context, _isSaved)),
                            Row(
                              children: [
                                _buildIconButton(
                                  _isSaved
                                      ? Icons.favorite_rounded
                                      : Icons.favorite_border_rounded,
                                  _toggleSaved,
                                  color: _isSaved
                                      ? AppColors.warmCoral
                                      : AppColors.textPrimary,
                                ),
                                const SizedBox(width: 12),
                                _buildIconButton(Icons.share_outlined, () {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    SnackBar(
                                        content:
                                            Text('Share ${provider.name}')),
                                  );
                                }),
                              ],
                            ),
                          ],
                        ),
                      ),
                    ],
                  ),

                  const SizedBox(height: 24),

                  // Provider Info
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(provider.name,
                                  style: AppTextStyles.displayLarge),
                            ),
                            if (provider.isVerified)
                              Container(
                                padding: const EdgeInsets.symmetric(
                                    horizontal: 8, vertical: 4),
                                decoration: BoxDecoration(
                                  color: AppColors.selectionLight,
                                  borderRadius: BorderRadius.circular(6),
                                ),
                                child: Row(
                                  children: [
                                    const Icon(Icons.check,
                                        size: 14, color: AppColors.deepTeal),
                                    const SizedBox(width: 4),
                                    Text(
                                      'Verified',
                                      style: AppTextStyles.caption.copyWith(
                                        color: AppColors.deepTeal,
                                        fontWeight: FontWeight.w600,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                          ],
                        ),
                        const SizedBox(height: 8),
                        Builder(builder: (context) {
                          final effectiveCategory =
                              category ?? provider.category;
                          return Text(
                            effectiveCategory != null
                                ? '${effectiveCategory.emoji} ${effectiveCategory.name}'
                                : 'Local Service',
                            style: AppTextStyles.bodyLarge
                                .copyWith(color: AppColors.textSecondary),
                          );
                        }),
                        const SizedBox(height: 12),
                        if (provider.reviewCount > 0) ...[
                          Row(
                            children: [
                              const Icon(Icons.star_rounded,
                                  color: AppColors.warmMarigold, size: 20),
                              const SizedBox(width: 4),
                              Text(provider.rating.toStringAsFixed(1),
                                  style: AppTextStyles.label
                                      .copyWith(fontSize: 16)),
                              const SizedBox(width: 4),
                              Text('(${provider.reviewCount} reviews)',
                                  style: AppTextStyles.bodyMedium.copyWith(
                                      color: AppColors.textSecondary)),
                            ],
                          ),
                          const SizedBox(height: 8),
                        ] else ...[
                          Text(
                            'No ratings yet',
                            style: AppTextStyles.bodyMedium.copyWith(
                                color: AppColors.textSecondary,
                                fontStyle: FontStyle.italic),
                          ),
                          const SizedBox(height: 8),
                        ],
                        Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Icon(Icons.location_on_outlined,
                                size: 18, color: AppColors.textSecondary),
                            const SizedBox(width: 4),
                            Expanded(
                              child: RichText(
                                maxLines: 3,
                                overflow: TextOverflow.ellipsis,
                                text: TextSpan(
                                  style: AppTextStyles.bodyMedium
                                      .copyWith(color: AppColors.textSecondary),
                                  children: [
                                    TextSpan(
                                      text: provider.distance < 1.0
                                          ? '${(provider.distance * 1000).toInt()}m away'
                                          : '${provider.distance.toStringAsFixed(1)}km away',
                                    ),
                                    if (provider.location != null &&
                                        provider.location!.isNotEmpty) ...[
                                      const TextSpan(text: ' · '),
                                      TextSpan(text: provider.location!),
                                    ] else ...[
                                      const TextSpan(text: ' · '),
                                      const TextSpan(
                                          text: 'Location not available'),
                                    ],
                                  ],
                                ),
                              ),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 32),

                  // About Section
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20.0),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('About',
                            style: AppTextStyles.headingMedium
                                .copyWith(color: AppColors.textPrimary)),
                        const SizedBox(height: 12),
                        Text(
                          provider.description,
                          style: AppTextStyles.bodyMedium.copyWith(
                              color: AppColors.textSecondary, height: 1.5),
                        ),
                      ],
                    ),
                  ),

                  const SizedBox(height: 32),
                  Divider(color: AppColors.border),
                  const SizedBox(height: 24),

                  // Services
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 20.0),
                    child: Text('Services',
                        style: AppTextStyles.headingMedium
                            .copyWith(color: AppColors.textPrimary)),
                  ),
                  const SizedBox(height: 16),

                  ListView.builder(
                    padding: const EdgeInsets.symmetric(horizontal: 20),
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: provider.services.length,
                    itemBuilder: (context, index) {
                      return _ServiceItemCard(
                          service: provider.services[index]);
                    },
                  ),
                ],
              ),
            ),

            // Sticky Bottom CTA
            Positioned(
              left: 0,
              right: 0,
              bottom: 0,
              child: Container(
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  boxShadow: const [
                    BoxShadow(
                        color: Color(0x05000000),
                        blurRadius: 10,
                        offset: Offset(0, -4)),
                  ],
                ),
                child: SafeArea(
                  top: false,
                  child: Row(
                    children: [
                      Expanded(
                        child: ElevatedButton(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.surface,
                            foregroundColor: AppColors.deepTeal,
                            side: const BorderSide(color: AppColors.deepTeal),
                          ),
                          onPressed: () async {
                            if (provider.phone != null &&
                                provider.phone!.isNotEmpty) {
                              final Uri launchUri = Uri(
                                scheme: 'tel',
                                path: provider.phone,
                              );
                              if (await canLaunchUrl(launchUri)) {
                                await launchUrl(launchUri,
                                    mode: LaunchMode.externalApplication);
                              } else {
                                if (context.mounted) {
                                  ScaffoldMessenger.of(context).showSnackBar(
                                    const SnackBar(
                                        content: Text(
                                            'Could not launch phone dialer.')),
                                  );
                                }
                              }
                            } else {
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(
                                    content:
                                        Text('Phone number not available.')),
                              );
                            }
                          },
                          child: const Row(
                            mainAxisAlignment: MainAxisAlignment.center,
                            children: [
                              Icon(Icons.call_outlined, size: 20),
                              SizedBox(width: 8),
                              Text('Call'),
                            ],
                          ),
                        ),
                      ),
                      const SizedBox(width: 16),
                      if (provider.whatsappEnabled)
                        Expanded(
                          child: ElevatedButton(
                            style: ElevatedButton.styleFrom(
                              backgroundColor:
                                  const Color(0xFF25D366), // WhatsApp Green
                              foregroundColor: Colors.white,
                            ),
                            onPressed: () async {
                              if (provider.whatsappEnabled &&
                                  provider.phone != null &&
                                  provider.phone!.isNotEmpty) {
                                String cleanNumber = provider.phone!
                                    .replaceAll(RegExp(r'[^\d]'), '');

                                // Ensure country code for standard 10-digit Indian numbers
                                if (cleanNumber.length == 10) {
                                  cleanNumber = '91$cleanNumber';
                                }

                                final Uri whatsappUri =
                                    Uri.parse('https://wa.me/$cleanNumber');
                                if (await canLaunchUrl(whatsappUri)) {
                                  await launchUrl(whatsappUri,
                                      mode: LaunchMode.externalApplication);
                                } else {
                                  if (context.mounted) {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      const SnackBar(
                                          content: Text(
                                              'Could not launch WhatsApp.')),
                                    );
                                  }
                                }
                              } else {
                                ScaffoldMessenger.of(context).showSnackBar(
                                  const SnackBar(
                                      content: Text('WhatsApp not available.')),
                                );
                              }
                            },
                            child: const Row(
                              mainAxisAlignment: MainAxisAlignment.center,
                              children: [
                                Icon(Icons.chat_bubble_outline, size: 20),
                                SizedBox(width: 8),
                                Text('WhatsApp'),
                              ],
                            ),
                          ),
                        ),
                    ],
                  ),
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildIconButton(IconData icon, VoidCallback onTap, {Color? color}) {
    return GestureDetector(
      behavior: HitTestBehavior.opaque,
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.all(8),
        decoration: BoxDecoration(
          color: AppColors.surface,
          shape: BoxShape.circle,
          boxShadow: const [
            BoxShadow(
                color: Color(0x10000000), blurRadius: 8, offset: Offset(0, 2)),
          ],
        ),
        child: Icon(icon, color: color ?? AppColors.textPrimary, size: 20),
      ),
    );
  }
}

class _ServiceItemCard extends StatelessWidget {
  final ServiceModel service;

  const _ServiceItemCard({required this.service});

  @override
  Widget build(BuildContext context) {
    return Container(
      margin: const EdgeInsets.only(bottom: 12),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border, width: 1),
        boxShadow: const [
          BoxShadow(
              color: Color(0x02000000), blurRadius: 8, offset: Offset(0, 2)),
        ],
      ),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  service.name,
                  style: AppTextStyles.headingSmall
                      .copyWith(color: AppColors.textPrimary),
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    Text(
                      '₹${service.price.toInt()}',
                      style: AppTextStyles.label
                          .copyWith(color: AppColors.textPrimary),
                    ),
                    const SizedBox(width: 8),
                    Text('·',
                        style: AppTextStyles.bodyMedium
                            .copyWith(color: AppColors.textSecondary)),
                    const SizedBox(width: 8),
                    Text(
                      service.duration,
                      style: AppTextStyles.bodyMedium
                          .copyWith(color: AppColors.textSecondary),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
