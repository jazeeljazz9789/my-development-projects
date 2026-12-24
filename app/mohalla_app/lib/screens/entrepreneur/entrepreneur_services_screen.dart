import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../models/service_model.dart';
import '../../models/provider_model.dart';
import '../../repositories/provider_repository.dart';
import '../../repositories/service_repository.dart';
import '../../core/network/api_client.dart';
import 'add_service_screen.dart';

import '../../services/secure_storage_service.dart';

class EntrepreneurServicesScreen extends StatefulWidget {
  const EntrepreneurServicesScreen({super.key});

  @override
  State<EntrepreneurServicesScreen> createState() =>
      _EntrepreneurServicesScreenState();
}

class _EntrepreneurServicesScreenState
    extends State<EntrepreneurServicesScreen> {
  final ProviderRepository _providerRepository =
      ApiProviderRepository(apiClient);
  final ServiceRepository _serviceRepository = ApiServiceRepository(apiClient);
  bool _isLoading = true;
  ProviderModel? _provider;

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

      final providers = await _providerRepository.getProviders(userId: userId);

      if (providers.isNotEmpty) {
        final p = await _providerRepository.getProviderById(providers.first.id);
        if (mounted) {
          setState(() {
            _provider = p;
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
            SnackBar(content: Text('Failed to load services: $e')));
      }
    }
  }

  void _deleteService(String serviceId) async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: AppColors.surface,
        title: Text('Delete this service?', style: AppTextStyles.headingSmall),
        content: Text('Customers will no longer be able to book this service.',
            style: AppTextStyles.bodyMedium),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text('Cancel',
                style: AppTextStyles.button
                    .copyWith(color: AppColors.textSecondary)),
          ),
          ElevatedButton(
            onPressed: () => Navigator.pop(context, true),
            style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.error,
                foregroundColor: AppColors.surface),
            child: const Text('Delete'),
          ),
        ],
      ),
    );

    if (confirm == true && _provider != null) {
      try {
        await _serviceRepository.deleteService(serviceId);
        _loadData();
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
              const SnackBar(content: Text('Service deleted successfully.')));
        }
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text('Failed to delete service: $e')));
        }
      }
    }
  }

  void _toggleServiceStatus(ServiceModel service) async {
    if (_provider != null) {
      try {
        final updatedService = service.copyWith(isActive: !service.isActive);
        await _serviceRepository.updateService(
            updatedService.id, updatedService);
        _loadData();
      } catch (e) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text('Failed to update status: $e')));
        }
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

    final services = _provider?.services ?? [];

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        leading: Navigator.canPop(context)
            ? IconButton(
                icon: Icon(Icons.arrow_back_rounded,
                    color: AppColors.primaryText),
                onPressed: () => Navigator.pop(context),
              )
            : null,
        title: Text('My Services', style: AppTextStyles.headingMedium),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh_rounded, color: AppColors.deepTeal),
            onPressed: _loadData,
          ),
          IconButton(
            icon:
                const Icon(Icons.add_circle_outline, color: AppColors.deepTeal),
            onPressed: _provider == null
                ? null
                : () async {
                    final result = await Navigator.push(
                      context,
                      MaterialPageRoute(
                          builder: (_) =>
                              AddServiceScreen(providerId: _provider!.id)),
                    );
                    if (result == true) {
                      _loadData();
                    }
                  },
          ),
        ],
      ),
      body: RefreshIndicator(
        color: AppColors.deepTeal,
        onRefresh: _loadData,
        child: services.isEmpty
            ? LayoutBuilder(
                builder: (context, constraints) => SingleChildScrollView(
                  physics: const AlwaysScrollableScrollPhysics(),
                  child: ConstrainedBox(
                    constraints:
                        BoxConstraints(minHeight: constraints.maxHeight),
                    child: Center(
                      child: Column(
                        mainAxisAlignment: MainAxisAlignment.center,
                        children: [
                          const Text('🛠️', style: TextStyle(fontSize: 40)),
                          const SizedBox(height: 16),
                          Text('No services yet',
                              style: AppTextStyles.headingMedium),
                          const SizedBox(height: 8),
                          Text('Add a service so customers can book you.',
                              style: AppTextStyles.bodyMedium),
                          const SizedBox(height: 24),
                          ElevatedButton(
                            onPressed: _provider == null
                                ? null
                                : () async {
                                    final result = await Navigator.push(
                                      context,
                                      MaterialPageRoute(
                                          builder: (_) => AddServiceScreen(
                                                providerId: _provider!.id,
                                              )),
                                    );
                                    if (result == true) _loadData();
                                  },
                            style: ElevatedButton.styleFrom(
                              backgroundColor: AppColors.deepTeal,
                              foregroundColor: AppColors.surface,
                              shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(12)),
                            ),
                            child: const Text('Add Service',
                                style: TextStyle(fontWeight: FontWeight.bold)),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              )
            : ListView.builder(
                physics: const AlwaysScrollableScrollPhysics(),
              padding: const EdgeInsets.all(24),
              itemCount: services.length,
              itemBuilder: (context, index) {
                final s = services[index];
                return Container(
                  margin: const EdgeInsets.only(bottom: 16),
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: AppColors.surface,
                    borderRadius: BorderRadius.circular(20),
                    border: Border.all(color: AppColors.border),
                    boxShadow: const [
                      BoxShadow(
                          color: Color(0x04000000),
                          blurRadius: 8,
                          offset: Offset(0, 4)),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(
                            child:
                                Text(s.name, style: AppTextStyles.headingSmall),
                          ),
                          Switch(
                            value: s.isActive,
                            onChanged: (val) => _toggleServiceStatus(s),
                            activeColor: AppColors.success,
                          ),
                        ],
                      ),
                      Text(s.description,
                          style: AppTextStyles.bodyMedium
                              .copyWith(color: AppColors.textSecondary)),
                      const SizedBox(height: 16),
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(
                                horizontal: 10, vertical: 4),
                            decoration: BoxDecoration(
                              color: s.isActive
                                  ? AppColors.success.withOpacity(0.1)
                                  : AppColors.border,
                              borderRadius: BorderRadius.circular(6),
                            ),
                            child: Text(
                              s.isActive ? 'ACTIVE' : 'INACTIVE',
                              style: AppTextStyles.caption.copyWith(
                                color: s.isActive
                                    ? AppColors.success
                                    : AppColors.textSecondary,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                          const Spacer(),
                          Text(s.duration, style: AppTextStyles.bodyMedium),
                          const SizedBox(width: 12),
                          Text('₹${s.price.toInt()}',
                              style: AppTextStyles.headingSmall
                                  .copyWith(color: AppColors.deepTeal)),
                        ],
                      ),
                      const SizedBox(height: 16),
                      Divider(color: AppColors.border),
                      Row(
                        children: [
                          Expanded(
                            child: TextButton.icon(
                              onPressed: () => _deleteService(s.id),
                              icon: const Icon(Icons.delete_outline_rounded,
                                  size: 18),
                              label: const Text('Delete'),
                              style: TextButton.styleFrom(
                                  foregroundColor: AppColors.error),
                            ),
                          ),
                          Container(
                              width: 1, height: 24, color: AppColors.border),
                          Expanded(
                            child: TextButton.icon(
                              onPressed: _provider == null
                                  ? null
                                  : () async {
                                      final result = await Navigator.push(
                                        context,
                                        MaterialPageRoute(
                                            builder: (_) => AddServiceScreen(
                                                providerId: _provider!.id,
                                                serviceToEdit: s)),
                                      );
                                      if (result == true) _loadData();
                                    },
                              icon: const Icon(Icons.edit_outlined, size: 18),
                              label: const Text('Edit'),
                              style: TextButton.styleFrom(
                                  foregroundColor: AppColors.deepTeal),
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                );
              },
            ),
      ),
    );
  }
}
