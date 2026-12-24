import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import 'admin_approvals_screen.dart';
import 'admin_categories_screen.dart';
import 'admin_profile_screen.dart';
import '../../models/provider_model.dart';
import '../../models/category_model.dart';
import '../../repositories/provider_repository.dart';
import '../../repositories/category_repository.dart';
import '../../core/network/api_client.dart';
import '../../services/secure_storage_service.dart';
import '../../services/auth_service.dart';
import '../../navigation/app_router.dart';

import 'admin_users_screen.dart';
import 'admin_support_screen.dart';

class AdminHomeScreen extends StatefulWidget {
  const AdminHomeScreen({super.key});

  @override
  State<AdminHomeScreen> createState() => _AdminHomeScreenState();
}

class _AdminHomeScreenState extends State<AdminHomeScreen> {
  int _currentIndex = 0;
  DateTime? _lastBackPressTime;

  final List<Widget> _screens = [
    const _DashboardTab(),
    const AdminUsersScreen(),
    const AdminApprovalsScreen(),
    const AdminCategoriesScreen(),
    const AdminSupportScreen(),
    const AdminProfileScreen(),
  ];

  bool _isCheckingRole = true;
  bool _isAuthorized = false;

  @override
  void initState() {
    super.initState();
    _checkRole();
  }

  Future<void> _checkRole() async {
    final storage = SecureStorageService();
    final user = await storage.getUser();
    if (mounted) {
      setState(() {
        _isCheckingRole = false;
        _isAuthorized = user['role'] == 'admin';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isCheckingRole) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: const Center(
            child: CircularProgressIndicator(color: AppColors.deepTeal)),
      );
    }

    if (!_isAuthorized) {
      return Scaffold(
        backgroundColor: AppColors.background,
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Icon(Icons.security, size: 64, color: AppColors.error),
              const SizedBox(height: 16),
              Text('Access Denied', style: AppTextStyles.headingLarge),
              const SizedBox(height: 8),
              Text('Administrator access is required.',
                  style: AppTextStyles.bodyMedium),
              const SizedBox(height: 24),
              ElevatedButton(
                style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.deepTeal,
                    foregroundColor: Colors.white),
                onPressed: () async {
                  final authService = AuthService(apiClient);
                  await authService.logout();
                  if (context.mounted) {
                    Navigator.pushReplacementNamed(
                        context, AppRouter.roleSelection);
                  }
                },
                child: const Text('Return to Login'),
              ),
            ],
          ),
        ),
      );
    }

    return PopScope(
      canPop: false,
      onPopInvokedWithResult: (didPop, result) {
        if (didPop) return;
        if (_currentIndex != 0) {
          setState(() => _currentIndex = 0);
          return;
        }
        final now = DateTime.now();
        if (_lastBackPressTime == null ||
            now.difference(_lastBackPressTime!) > const Duration(seconds: 2)) {
          _lastBackPressTime = now;
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: const Text('Press back again to exit'),
              duration: const Duration(seconds: 2),
              behavior: SnackBarBehavior.floating,
              shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(10),
              ),
            ),
          );
        } else {
          SystemNavigator.pop();
        }
      },
      child: Scaffold(
        backgroundColor: AppColors.background,
        body: _screens[_currentIndex],
        bottomNavigationBar: Container(
          decoration: BoxDecoration(
            color: AppColors.surface,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withOpacity(0.06),
                blurRadius: 20,
                offset: const Offset(0, -4),
              ),
            ],
          ),
          child: SafeArea(
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
              child: SingleChildScrollView(
                scrollDirection: Axis.horizontal,
                child: ConstrainedBox(
                  constraints: BoxConstraints(
                    minWidth: MediaQuery.of(context).size.width - 16,
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceAround,
                    children: [
                      _buildNavItem(0, Icons.dashboard_outlined,
                          Icons.dashboard_rounded, 'Dashboard'),
                      _buildNavItem(1, Icons.people_outline_rounded,
                          Icons.people_rounded, 'Users'),
                      _buildNavItem(2, Icons.verified_user_outlined,
                          Icons.verified_user_rounded, 'Approvals'),
                      _buildNavItem(3, Icons.category_outlined,
                          Icons.category_rounded, 'Categories'),
                      _buildNavItem(4, Icons.support_agent_outlined,
                          Icons.support_agent_rounded, 'Support'),
                      _buildNavItem(5, Icons.person_outline_rounded,
                          Icons.person_rounded, 'Profile'),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildNavItem(
      int index, IconData icon, IconData activeIcon, String label) {
    final isActive = _currentIndex == index;
    return GestureDetector(
      onTap: () => setState(() => _currentIndex = index),
      behavior: HitTestBehavior.opaque,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
        decoration: BoxDecoration(
          color: isActive
              ? AppColors.deepTeal.withOpacity(0.08)
              : Colors.transparent,
          borderRadius: BorderRadius.circular(16),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(
              isActive ? activeIcon : icon,
              color: isActive ? AppColors.deepTeal : AppColors.mutedText,
              size: 24,
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: AppTextStyles.caption.copyWith(
                color: isActive ? AppColors.deepTeal : AppColors.mutedText,
                fontWeight: isActive ? FontWeight.w600 : FontWeight.w400,
                fontSize: 10,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _DashboardTab extends StatefulWidget {
  const _DashboardTab();

  @override
  State<_DashboardTab> createState() => _DashboardTabState();
}

class _DashboardTabState extends State<_DashboardTab> {
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  final CategoryRepository _categoryRepository =
      ApiCategoryRepository(apiClient);

  bool _isLoading = true;
  int _professionalsCount = 0;
  int _categoriesCount = 0;
  int _pendingCount = 0;
  List<CategoryModel> _categories = [];
  List<ProviderModel> _pendingProviders = [];

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    try {
      final dashboardData = await apiClient.get('/admin/dashboard');
      final providers = await _providerRepository.getProviders(verified: false);
      final categories = await _categoryRepository.getCategories();

      if (mounted) {
        setState(() {
          _professionalsCount = dashboardData['professionals'] ?? 0;
          _categoriesCount = dashboardData['categories'] ?? 0;
          _pendingCount = dashboardData['pendingApprovals'] ?? 0;

          _categories = categories;
          _pendingProviders = providers;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context)
            .showSnackBar(SnackBar(content: Text('Error: $e')));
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
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: Text('Admin Dashboard', style: AppTextStyles.headingMedium),
        actions: [
          IconButton(
            icon: Icon(Icons.notifications_none_rounded,
                color: AppColors.primaryText),
            onPressed: () {},
          ),
          IconButton(
            icon: const Icon(Icons.logout_rounded, color: AppColors.error),
            tooltip: 'Logout',
            onPressed: () => showAdminLogoutDialog(context),
          ),
        ],
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Platform Overview',
                style: AppTextStyles.displayLarge.copyWith(fontSize: 28)),
            const SizedBox(height: 8),
            Text('Mohalla Global Metrics',
                style: AppTextStyles.bodyLarge
                    .copyWith(color: AppColors.secondaryText)),
            const SizedBox(height: 32),
            GridView.count(
              crossAxisCount: 2,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              crossAxisSpacing: 16,
              mainAxisSpacing: 16,
              childAspectRatio: 0.7,
              children: [
                _buildStatCard('Total Professionals', '$_professionalsCount',
                    Icons.storefront_rounded, AppColors.deepTeal),
                _buildStatCard('Categories', '$_categoriesCount',
                    Icons.category_rounded, AppColors.warmMarigold),
                _buildStatCard('Pending Approvals', '$_pendingCount',
                    Icons.pending_actions_rounded, AppColors.terracotta),
              ],
            ),
            const SizedBox(height: 40),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              crossAxisAlignment: CrossAxisAlignment.end,
              children: [
                Text('Pending Approvals', style: AppTextStyles.headingMedium),
              ],
            ),
            const SizedBox(height: 16),
            if (_pendingProviders.isEmpty)
              Padding(
                padding: const EdgeInsets.symmetric(vertical: 24),
                child: Text('No pending approvals.',
                    style: AppTextStyles.bodyMedium
                        .copyWith(color: AppColors.mutedText)),
              )
            else
              ..._pendingProviders.take(3).map((p) => _buildApprovalCard(
                    name: p.businessName,
                    category: p.category?.name ??
                        _categories
                            .firstWhere((c) => c.id == p.categoryId,
                                orElse: () => CategoryModel(
                                    id: '',
                                    name: 'Unknown',
                                    emoji: '',
                                    active: false))
                            .name,
                    dateApplied: 'Recently',
                  )),
          ],
        ),
      ),
    );
  }

  Widget _buildStatCard(
      String title, String value, IconData icon, Color color) {
    return Container(
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(24),
        border: Border.all(color: AppColors.border, width: 1),
        boxShadow: const [
          BoxShadow(
              color: Color(0x04000000), blurRadius: 8, offset: Offset(0, 4)),
        ],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.all(10),
            decoration: BoxDecoration(
              color: color.withValues(alpha: 0.1),
              borderRadius: BorderRadius.circular(12),
            ),
            child: Icon(icon, color: color, size: 24),
          ),
          const Spacer(),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(value,
                  style: AppTextStyles.headingMedium.copyWith(fontSize: 24)),
              const SizedBox(height: 4),
              Text(
                title,
                style: AppTextStyles.caption
                    .copyWith(color: AppColors.secondaryText),
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildApprovalCard({
    required String name,
    required String category,
    required String dateApplied,
  }) {
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(20),
        border: Border.all(color: AppColors.border, width: 1),
        boxShadow: const [
          BoxShadow(
              color: Color(0x04000000), blurRadius: 8, offset: Offset(0, 4)),
        ],
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(name, style: AppTextStyles.headingSmall),
                const SizedBox(height: 6),
                Row(
                  children: [
                    Icon(Icons.category_rounded,
                        size: 14, color: AppColors.mutedText),
                    const SizedBox(width: 4),
                    Text(category, style: AppTextStyles.bodySmall),
                  ],
                ),
                const SizedBox(height: 6),
                Text('Applied: $dateApplied', style: AppTextStyles.caption),
              ],
            ),
          ),
          Row(
            children: [
              IconButton(
                onPressed: () {},
                icon: const Icon(Icons.close_rounded, color: AppColors.error),
                style: IconButton.styleFrom(
                  backgroundColor: AppColors.errorBackground,
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12)),
                ),
              ),
              const SizedBox(width: 12),
              IconButton(
                onPressed: () {},
                icon: const Icon(Icons.check_rounded, color: AppColors.success),
                style: IconButton.styleFrom(
                  backgroundColor: AppColors.successBackground,
                  shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12)),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}
