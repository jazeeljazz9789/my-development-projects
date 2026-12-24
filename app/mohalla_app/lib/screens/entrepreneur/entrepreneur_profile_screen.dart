import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../repositories/provider_repository.dart';
import '../../core/network/api_client.dart';
import 'dart:io';
import 'package:image_picker/image_picker.dart';
import 'package:path_provider/path_provider.dart';
import 'package:shared_preferences/shared_preferences.dart';
import 'edit_entrepreneur_profile_screen.dart';
import 'entrepreneur_services_screen.dart';
import 'entrepreneur_requests_screen.dart';
import 'entrepreneur_earnings_screen.dart';
import '../customer/settings_screen.dart';
import '../customer/help_support_screen.dart';
import '../../navigation/app_router.dart';
import '../../services/secure_storage_service.dart';
import '../../services/auth_service.dart';

class EntrepreneurProfileScreen extends StatefulWidget {
  final void Function(int tabIndex)? onNavigateTab;

  const EntrepreneurProfileScreen({super.key, this.onNavigateTab});

  @override
  State<EntrepreneurProfileScreen> createState() =>
      _EntrepreneurProfileScreenState();
}

class _EntrepreneurProfileScreenState extends State<EntrepreneurProfileScreen> {
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  ProviderModel? _provider;
  bool _isLoading = true;
  File? _profileImage;
  final ImagePicker _picker = ImagePicker();

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    try {
      final storage = SecureStorageService();
      final user = await storage.getUser();
      final userId = user['id'];

      if (userId == null) {
        throw Exception('Not logged in');
      }

      await _loadProfileImage(userId);

      final providers = await _providerRepository.getProviders(userId: userId);

      if (providers.isNotEmpty) {
        final fullProvider =
            await _providerRepository.getProviderById(providers.first.id);
        if (mounted) {
          setState(() {
            _provider = fullProvider ?? providers.first;
            _isLoading = false;
          });
        }
      } else {
        if (mounted) {
          setState(() {
            _isLoading = false;
          });
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Failed to load profile: $e')));
      }
    }
  }

  Future<void> _loadProfileImage(String userId) async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final imagePath = prefs.getString('profile_image_$userId');
      if (imagePath != null) {
        final file = File(imagePath);
        if (await file.exists()) {
          if (mounted) {
            setState(() {
              _profileImage = file;
            });
          }
        } else {
          await prefs.remove('profile_image_$userId');
        }
      }
    } catch (e) {
      debugPrint('Failed to load profile image: $e');
    }
  }

  Future<void> _pickImage() async {
    try {
      final storage = SecureStorageService();
      final user = await storage.getUser();
      final userId = user['id'];

      if (userId == null) return;

      final XFile? image = await _picker.pickImage(
        source: ImageSource.gallery,
        maxWidth: 512,
        maxHeight: 512,
        imageQuality: 80,
      );

      if (image != null) {
        final directory = await getApplicationDocumentsDirectory();
        final fileName = 'profile_$userId.jpg';
        final savedImage =
            await File(image.path).copy('${directory.path}/$fileName');

        final prefs = await SharedPreferences.getInstance();
        await prefs.setString('profile_image_$userId', savedImage.path);

        if (mounted) {
          setState(() {
            _profileImage = savedImage;
          });
        }
      }
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Failed to update profile picture: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: const Center(
            child: CircularProgressIndicator(color: AppColors.deepTeal)),
      );
    }

    if (_provider == null) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: Center(
          child: Padding(
            padding: const EdgeInsets.all(24.0),
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(Icons.business_center_outlined,
                    size: 64, color: AppColors.mutedText),
                const SizedBox(height: 16),
                Text('Profile Not Found', style: AppTextStyles.headingMedium),
                const SizedBox(height: 8),
                Text(
                  'We could not load your entrepreneur profile. Please try refreshing or log in again.',
                  textAlign: TextAlign.center,
                  style: AppTextStyles.bodyMedium
                      .copyWith(color: AppColors.textSecondary),
                ),
                const SizedBox(height: 24),
                ElevatedButton.icon(
                  onPressed: _loadData,
                  icon: const Icon(Icons.refresh_rounded),
                  label: const Text('Retry'),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.deepTeal,
                    foregroundColor: Colors.white,
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12)),
                    padding: const EdgeInsets.symmetric(
                        horizontal: 24, vertical: 12),
                  ),
                ),
                const SizedBox(height: 12),
                OutlinedButton.icon(
                  onPressed: _confirmLogout,
                  icon:
                      const Icon(Icons.logout_rounded, color: AppColors.error),
                  label: const Text('Logout',
                      style: TextStyle(color: AppColors.error)),
                  style: OutlinedButton.styleFrom(
                    side: const BorderSide(color: AppColors.error),
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(12)),
                    padding: const EdgeInsets.symmetric(
                        horizontal: 24, vertical: 12),
                  ),
                ),
              ],
            ),
          ),
        ),
      );
    }

    final p = _provider!;

    return Scaffold(
      backgroundColor: AppColors.background,
      body: SafeArea(
        child: RefreshIndicator(
          color: AppColors.deepTeal,
          onRefresh: _loadData,
          child: SingleChildScrollView(
            physics: const AlwaysScrollableScrollPhysics(),
            padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0),
            child: Column(
            children: [
              const SizedBox(height: 24),
              // Business Avatar
              Stack(
                children: [
                  Container(
                    width: 100,
                    height: 100,
                    decoration: BoxDecoration(
                      color: AppColors.deepTeal,
                      shape: BoxShape.circle,
                      image: _profileImage != null
                          ? DecorationImage(
                              image: FileImage(_profileImage!),
                              fit: BoxFit.cover,
                            )
                          : null,
                    ),
                    child: _profileImage == null
                        ? Center(
                            child: Text(
                              p.businessName.substring(0, 1).toUpperCase(),
                              style: AppTextStyles.displayLarge
                                  .copyWith(color: Colors.white, fontSize: 36),
                            ),
                          )
                        : null,
                  ),
                  Positioned(
                    bottom: 0,
                    right: 0,
                    child: GestureDetector(
                      onTap: _pickImage,
                      child: Container(
                        padding: const EdgeInsets.all(6),
                        decoration: BoxDecoration(
                          color: AppColors.warmMarigold,
                          shape: BoxShape.circle,
                          border:
                              Border.all(color: AppColors.surface, width: 2),
                        ),
                        child: const Icon(
                          Icons.camera_alt_rounded,
                          color: Colors.white,
                          size: 18,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Text(p.businessName,
                  style: AppTextStyles.headingMedium.copyWith(fontSize: 22)),
              const SizedBox(height: 4),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  Container(
                    padding:
                        const EdgeInsets.symmetric(horizontal: 14, vertical: 5),
                    decoration: BoxDecoration(
                      color: AppColors.warmMarigold.withOpacity(0.12),
                      borderRadius: BorderRadius.circular(20),
                    ),
                    child: Text(
                      'Entrepreneur',
                      style: AppTextStyles.caption.copyWith(
                        color: AppColors.warmMarigold,
                        fontWeight: FontWeight.w600,
                        fontSize: 12,
                      ),
                    ),
                  ),
                  if (p.category != null) ...[
                    const SizedBox(width: 8),
                    Container(
                      padding:
                          const EdgeInsets.symmetric(horizontal: 14, vertical: 5),
                      decoration: BoxDecoration(
                        color: AppColors.deepTeal.withOpacity(0.12),
                        borderRadius: BorderRadius.circular(20),
                      ),
                      child: Text(
                        '${p.category!.emoji} ${p.category!.name}',
                        style: AppTextStyles.caption.copyWith(
                          color: AppColors.deepTeal,
                          fontWeight: FontWeight.w600,
                          fontSize: 12,
                        ),
                      ),
                    ),
                  ],
                ],
              ),
              const SizedBox(height: 28),

              // Contact Info Card
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppColors.border),
                ),
                child: Column(
                  children: [
                    _buildInfoRow(
                        Icons.category_outlined,
                        p.category != null
                            ? '${p.category!.emoji} ${p.category!.name}'
                            : 'Category: Not set'),
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      child: Divider(color: AppColors.border, height: 1),
                    ),
                    _buildInfoRow(
                        Icons.person_outlined, 'Owner: ${p.ownerName}'),
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      child: Divider(color: AppColors.border, height: 1),
                    ),
                    _buildInfoRow(
                        Icons.phone_outlined,
                        p.phone?.isNotEmpty == true
                            ? p.phone!
                            : 'Not provided'),
                    Padding(
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      child: Divider(color: AppColors.border, height: 1),
                    ),
                    _buildInfoRow(
                        Icons.location_on_outlined,
                        p.location?.isNotEmpty == true
                            ? p.location!
                            : 'Not provided'),
                  ],
                ),
              ),

              const SizedBox(height: 24),

              // Stats Row
              Row(
                children: [
                  Expanded(
                    child: _buildMiniStat(
                      'Rating',
                      '${p.rating}',
                      Icons.star_rounded,
                      AppColors.warmMarigold,
                      onTap: () => _showReviewSummary(p),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildMiniStat(
                      'Services',
                      '${p.services.length}',
                      Icons.design_services_rounded,
                      AppColors.deepTeal,
                      onTap: () => _openServices(p),
                    ),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: _buildMiniStat(
                      'Reviews',
                      '${p.reviewCount}',
                      Icons.reviews_rounded,
                      AppColors.softGreen,
                      onTap: () => _showReviewSummary(p),
                    ),
                  ),
                ],
              ),

              const SizedBox(height: 24),

              // Menu Items
              _buildProfileMenuItem(
                icon: Icons.edit_outlined,
                title: 'Edit Profile',
                onTap: () async {
                  final result = await Navigator.push(
                    context,
                    MaterialPageRoute(
                        builder: (_) =>
                            EditEntrepreneurProfileScreen(provider: p)),
                  );
                  if (result == true) _loadData();
                },
              ),
              _buildProfileMenuItem(
                icon: Icons.receipt_long_rounded,
                title: 'Booking Requests',
                onTap: _openRequests,
              ),
              _buildProfileMenuItem(
                icon: Icons.design_services_rounded,
                title: 'My Services',
                onTap: () => _openServices(p),
              ),
              _buildProfileMenuItem(
                icon: Icons.account_balance_wallet_rounded,
                title: 'Earnings & Revenue',
                onTap: () => _openEarnings(p),
              ),
              _buildProfileMenuItem(
                icon: Icons.settings_rounded,
                title: 'Settings',
                onTap: _openSettings,
              ),
              _buildProfileMenuItem(
                icon: Icons.help_outline_rounded,
                title: 'Help & Support',
                onTap: _openHelpSupport,
              ),

              const SizedBox(height: 16),

              // Logout
              GestureDetector(
                onTap: _confirmLogout,
                child: Container(
                  width: double.infinity,
                  padding: const EdgeInsets.symmetric(vertical: 16),
                  decoration: BoxDecoration(
                    color: AppColors.surface,
                    borderRadius: BorderRadius.circular(16),
                    border: Border.all(color: AppColors.error.withOpacity(0.3)),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Icon(Icons.logout_rounded,
                          color: AppColors.error, size: 20),
                      const SizedBox(width: 10),
                      Text('Logout',
                          style: AppTextStyles.button
                              .copyWith(color: AppColors.error, fontSize: 15)),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 32),
            ],
          ),
        ),
      ),
    ),
  );
}

  void _openRequests() {
    if (widget.onNavigateTab != null) {
      widget.onNavigateTab!(0);
    } else {
      Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => const EntrepreneurRequestsScreen()),
      );
    }
  }

  void _openServices(ProviderModel p) async {
    if (widget.onNavigateTab != null) {
      widget.onNavigateTab!(1);
    } else {
      await Navigator.push(
        context,
        MaterialPageRoute(builder: (_) => const EntrepreneurServicesScreen()),
      );
      _loadData();
    }
  }

  void _openEarnings(ProviderModel p) {
    Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => EntrepreneurEarningsScreen(
          providerId: p.id,
          businessName: p.businessName,
        ),
      ),
    );
  }

  void _openSettings() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const SettingsScreen()),
    );
  }

  void _openHelpSupport() {
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => const HelpSupportScreen()),
    );
  }

  void _showReviewSummary(ProviderModel p) {
    showModalBottomSheet(
      context: context,
      backgroundColor: AppColors.surface,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
      ),
      builder: (context) => Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.center,
          children: [
            Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: AppColors.border,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            const SizedBox(height: 20),
            Row(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                const Icon(Icons.star_rounded,
                    color: AppColors.warmMarigold, size: 36),
                const SizedBox(width: 8),
                Text(
                  '${p.rating}',
                  style: AppTextStyles.displayMedium.copyWith(fontSize: 32),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              '${p.reviewCount} customer reviews',
              style: AppTextStyles.bodyMedium
                  .copyWith(color: AppColors.textSecondary),
            ),
            const SizedBox(height: 16),
            Text(
              'Ratings are submitted by verified neighborhood customers after completing their bookings.',
              textAlign: TextAlign.center,
              style: AppTextStyles.bodySmall
                  .copyWith(color: AppColors.textSecondary, height: 1.4),
            ),
            const SizedBox(height: 24),
            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(context),
                style: ElevatedButton.styleFrom(
                  backgroundColor: AppColors.deepTeal,
                  foregroundColor: Colors.white,
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(14)),
                  padding: const EdgeInsets.symmetric(vertical: 14),
                ),
                child: const Text('Close'),
              ),
            ),
          ],
        ),
      ),
    );
  }

  void _confirmLogout() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: Text('Logout', style: AppTextStyles.headingSmall),
        content: Text(
          'Are you sure you want to log out of your entrepreneur account?',
          style: AppTextStyles.bodyMedium,
        ),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text(
              'Cancel',
              style: AppTextStyles.button
                  .copyWith(color: AppColors.textSecondary),
            ),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context, true),
            style: ElevatedButton.styleFrom(
              backgroundColor: AppColors.error,
              foregroundColor: Colors.white,
            ),
            child: const Text('Logout'),
          ),
        ],
      ),
    );

    if (confirm == true && mounted) {
      final authService = AuthService(apiClient);
      await authService.logout();
      if (mounted) {
        Navigator.pushNamedAndRemoveUntil(
            context, AppRouter.roleSelection, (route) => false);
      }
    }
  }

  Widget _buildInfoRow(IconData icon, String value) {
    return Row(
      children: [
        Icon(icon, color: AppColors.deepTeal, size: 20),
        const SizedBox(width: 14),
        Expanded(
          child: Text(value,
              style: AppTextStyles.bodyMedium
                  .copyWith(color: AppColors.textPrimary, fontSize: 14)),
        ),
      ],
    );
  }

  Widget _buildMiniStat(
      String label, String value, IconData icon, Color color,
      {VoidCallback? onTap}) {
    final content = Container(
      padding: const EdgeInsets.symmetric(vertical: 16, horizontal: 12),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        border: Border.all(color: AppColors.border),
      ),
      child: Column(
        children: [
          Icon(icon, color: color, size: 22),
          const SizedBox(height: 8),
          Text(value,
              style: AppTextStyles.headingSmall
                  .copyWith(color: AppColors.textPrimary)),
          const SizedBox(height: 2),
          Text(label, style: AppTextStyles.caption.copyWith(fontSize: 11)),
        ],
      ),
    );

    if (onTap != null) {
      return GestureDetector(
        onTap: onTap,
        behavior: HitTestBehavior.opaque,
        child: content,
      );
    }
    return content;
  }

  Widget _buildProfileMenuItem({
    required IconData icon,
    required String title,
    required VoidCallback onTap,
  }) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        margin: const EdgeInsets.only(bottom: 12),
        padding: const EdgeInsets.symmetric(horizontal: 18, vertical: 16),
        decoration: BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: AppColors.border, width: 1),
        ),
        child: Row(
          children: [
            Container(
              padding: const EdgeInsets.all(10),
              decoration: BoxDecoration(
                color: AppColors.deepTeal.withOpacity(0.08),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Icon(icon, color: AppColors.deepTeal, size: 22),
            ),
            const SizedBox(width: 14),
            Expanded(
              child: Text(title,
                  style: AppTextStyles.bodyLarge
                      .copyWith(fontWeight: FontWeight.w500, fontSize: 15)),
            ),
            Icon(Icons.arrow_forward_ios_rounded,
                color: AppColors.mutedText, size: 16),
          ],
        ),
      ),
    );
  }
}
