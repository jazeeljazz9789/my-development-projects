import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/provider_model.dart';
import '../../models/category_model.dart';
import '../../repositories/provider_repository.dart';
import '../../repositories/category_repository.dart';
import '../../core/network/api_client.dart';

class AdminApprovalsScreen extends StatefulWidget {
  const AdminApprovalsScreen({super.key});

  @override
  State<AdminApprovalsScreen> createState() => _AdminApprovalsScreenState();
}

class _AdminApprovalsScreenState extends State<AdminApprovalsScreen> {
  int _selectedTabIndex = 0;
  final List<String> _tabs = ['Pending', 'Approved', 'Rejected'];
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  final CategoryRepository _categoryRepository =
      ApiCategoryRepository(apiClient);

  bool _isLoading = true;
  List<ProviderModel> _providers = [];
  List<CategoryModel> _categories = [];

  @override
  void initState() {
    super.initState();
    _loadData();
  }

  Future<void> _loadData() async {
    try {
      final providers = await _providerRepository.getProviders();
      final categories = await _categoryRepository.getCategories();

      if (mounted) {
        setState(() {
          _providers = providers;
          _categories = categories;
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

  Future<void> _updateStatus(
      String providerId, bool isVerified, bool active) async {
    try {
      await apiClient.put('/providers/$providerId',
          body: {'isVerified': isVerified, 'active': active});
      await _loadData();
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Status updated successfully')));
      }
    } catch (e) {
      if (mounted) {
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

    List<ProviderModel> displayedProviders = [];
    if (_selectedTabIndex == 0) {
      displayedProviders = _providers.where((p) => !p.isVerified).toList();
    } else if (_selectedTabIndex == 1) {
      displayedProviders = _providers.where((p) => p.isVerified).toList();
    } else {
      // Assuming Rejected means !active
      displayedProviders = _providers.where((p) => !p.active).toList();
    }

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: Text('Approvals', style: AppTextStyles.headingMedium),
      ),
      body: Column(
        children: [
          // Tabs
          Container(
            margin: const EdgeInsets.symmetric(horizontal: 24, vertical: 16),
            padding: const EdgeInsets.all(4),
            decoration: BoxDecoration(
              color: AppColors.border.withOpacity(0.5),
              borderRadius: BorderRadius.circular(100),
            ),
            child: Row(
              children: List.generate(_tabs.length, (index) {
                final isSelected = _selectedTabIndex == index;
                return Expanded(
                  child: GestureDetector(
                    onTap: () => setState(() => _selectedTabIndex = index),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 200),
                      padding: const EdgeInsets.symmetric(vertical: 12),
                      decoration: BoxDecoration(
                        color:
                            isSelected ? AppColors.surface : Colors.transparent,
                        borderRadius: BorderRadius.circular(100),
                        boxShadow: isSelected
                            ? [
                                const BoxShadow(
                                    color: Color(0x0A000000),
                                    blurRadius: 8,
                                    offset: Offset(0, 2))
                              ]
                            : [],
                      ),
                      alignment: Alignment.center,
                      child: Text(
                        _tabs[index],
                        style: AppTextStyles.label.copyWith(
                          color: isSelected
                              ? AppColors.primaryText
                              : AppColors.secondaryText,
                          fontWeight:
                              isSelected ? FontWeight.w600 : FontWeight.w500,
                        ),
                      ),
                    ),
                  ),
                );
              }),
            ),
          ),

          Expanded(
            child: displayedProviders.isEmpty
                ? Center(
                    child: Text('No providers found.',
                        style: AppTextStyles.bodyMedium
                            .copyWith(color: AppColors.mutedText)))
                : ListView.builder(
                    padding: const EdgeInsets.all(24),
                    itemCount: displayedProviders.length,
                    itemBuilder: (context, index) {
                      final p = displayedProviders[index];
                      final categoryName = p.category?.name ??
                          _categories
                              .firstWhere((c) => c.id == p.categoryId,
                                  orElse: () => CategoryModel(
                                      id: '',
                                      name: 'Unknown',
                                      emoji: '',
                                      active: false))
                              .name;
                      return _buildProviderCard(p, categoryName);
                    },
                  ),
          ),
        ],
      ),
    );
  }

  Widget _buildProviderCard(ProviderModel p, String categoryName) {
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
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(p.businessName, style: AppTextStyles.headingSmall),
              Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: _selectedTabIndex == 0
                      ? AppColors.warning.withOpacity(0.1)
                      : (_selectedTabIndex == 1
                          ? AppColors.success.withOpacity(0.1)
                          : AppColors.errorBackground),
                  borderRadius: BorderRadius.circular(6),
                ),
                child: Text(
                  _tabs[_selectedTabIndex],
                  style: AppTextStyles.caption.copyWith(
                    color: _selectedTabIndex == 0
                        ? AppColors.warning
                        : (_selectedTabIndex == 1
                            ? AppColors.success
                            : AppColors.error),
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Row(
            children: [
              Icon(Icons.category_rounded,
                  size: 14, color: AppColors.mutedText),
              const SizedBox(width: 4),
              Text(categoryName, style: AppTextStyles.bodyMedium),
            ],
          ),
          const SizedBox(height: 16),
          Divider(color: AppColors.border),
          const SizedBox(height: 16),
          if (_selectedTabIndex == 0)
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () =>
                        _updateStatus(p.id, false, false), // reject / disable
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.error,
                      side: const BorderSide(color: AppColors.error),
                    ),
                    child: const Text('Reject'),
                  ),
                ),
                const SizedBox(width: 16),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () =>
                        _updateStatus(p.id, true, true), // approve / enable
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.success,
                    ),
                    child: const Text('Approve'),
                  ),
                ),
              ],
            )
          else
            SizedBox(
              width: double.infinity,
              child: OutlinedButton(
                onPressed: () {},
                child: const Text('View Details'),
              ),
            ),
        ],
      ),
    );
  }
}
