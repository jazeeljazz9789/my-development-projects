import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../core/network/api_client.dart';

class AdminUserDetailScreen extends StatefulWidget {
  final String userId;

  const AdminUserDetailScreen({super.key, required this.userId});

  @override
  State<AdminUserDetailScreen> createState() => _AdminUserDetailScreenState();
}

class _AdminUserDetailScreenState extends State<AdminUserDetailScreen> {
  bool _isLoading = true;
  Map<String, dynamic>? _user;

  @override
  void initState() {
    super.initState();
    _loadUser();
  }

  Future<void> _loadUser() async {
    try {
      final response = await apiClient.get('/admin/users/${widget.userId}');
      if (mounted) {
        setState(() {
          _user = response;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Failed to load user details: $e')));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    if (_isLoading) {
      return Scaffold(
        backgroundColor: AppColors.background,
        appBar: AppBar(
          backgroundColor: AppColors.background,
          elevation: 0,
        ),
        body: const Center(
            child: CircularProgressIndicator(color: AppColors.deepTeal)),
      );
    }

    if (_user == null) {
      return Scaffold(
        backgroundColor: AppColors.background,
        appBar: AppBar(
          backgroundColor: AppColors.background,
          elevation: 0,
        ),
        body: Center(
          child: Text('User not found.', style: AppTextStyles.bodyMedium),
        ),
      );
    }

    final isEntrepreneur = _user!['role'] == 'entrepreneur';
    final providers = _user!['providers'] as List<dynamic>? ?? [];
    final provider = providers.isNotEmpty ? providers.first : null;

    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        title: Text('User Details', style: AppTextStyles.headingMedium),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            // Basic Info
            Container(
              width: double.infinity,
              padding: const EdgeInsets.all(20),
              decoration: BoxDecoration(
                color: AppColors.surface,
                borderRadius: BorderRadius.circular(20),
                border: Border.all(color: AppColors.border),
              ),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(_user!['name'] ?? 'Unknown',
                            style: AppTextStyles.headingMedium),
                      ),
                      Container(
                        padding: const EdgeInsets.symmetric(
                            horizontal: 10, vertical: 4),
                        decoration: BoxDecoration(
                          color: isEntrepreneur
                              ? AppColors.warmMarigold.withOpacity(0.1)
                              : AppColors.deepTeal.withOpacity(0.1),
                          borderRadius: BorderRadius.circular(6),
                        ),
                        child: Text(
                          isEntrepreneur ? 'Entrepreneur' : 'Customer',
                          style: AppTextStyles.caption.copyWith(
                            color: isEntrepreneur
                                ? AppColors.warmMarigold
                                : AppColors.deepTeal,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  _buildDetailRow(
                      Icons.email_outlined, 'Email', _user!['email'] ?? 'N/A'),
                  const SizedBox(height: 12),
                  _buildDetailRow(
                      Icons.phone_outlined, 'Phone', _user!['phone'] ?? 'N/A'),
                  const SizedBox(height: 12),
                  _buildDetailRow(
                      Icons.calendar_today_outlined,
                      'Joined',
                      _user!['createdAt'] != null
                          ? DateTime.parse(_user!['createdAt'])
                              .toLocal()
                              .toString()
                              .split(' ')[0]
                          : 'N/A'),
                  const SizedBox(height: 12),
                  _buildDetailRow(Icons.info_outline_rounded, 'Status',
                      _user!['status'] ?? 'N/A'),
                ],
              ),
            ),

            if (isEntrepreneur && provider != null) ...[
              const SizedBox(height: 24),
              Text('Provider Details', style: AppTextStyles.headingMedium),
              const SizedBox(height: 16),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(20),
                decoration: BoxDecoration(
                  color: AppColors.surface,
                  borderRadius: BorderRadius.circular(20),
                  border: Border.all(color: AppColors.border),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Expanded(
                          child: Text(provider['businessName'] ?? 'Unknown',
                              style: AppTextStyles.headingSmall),
                        ),
                        Container(
                          padding: const EdgeInsets.symmetric(
                              horizontal: 8, vertical: 4),
                          decoration: BoxDecoration(
                            color: provider['isVerified'] == true
                                ? AppColors.success.withOpacity(0.1)
                                : AppColors.warning.withOpacity(0.1),
                            borderRadius: BorderRadius.circular(4),
                          ),
                          child: Text(
                            provider['isVerified'] == true
                                ? 'Approved'
                                : 'Pending',
                            style: AppTextStyles.caption.copyWith(
                              color: provider['isVerified'] == true
                                  ? AppColors.success
                                  : AppColors.warning,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 16),
                    _buildDetailRow(Icons.description_outlined, 'Description',
                        provider['description'] ?? 'No description provided.'),
                    const SizedBox(height: 12),
                    _buildDetailRow(
                        Icons.location_on_outlined,
                        'Location',
                        provider['formattedAddress'] ??
                            'No location provided.'),
                    if (provider['services'] != null &&
                        (provider['services'] as List).isNotEmpty) ...[
                      const SizedBox(height: 16),
                      Divider(color: AppColors.border),
                      const SizedBox(height: 16),
                      Text(
                          'Services (${(provider['services'] as List).length})',
                          style: AppTextStyles.bodyMedium
                              .copyWith(fontWeight: FontWeight.w600)),
                      const SizedBox(height: 8),
                      ...(provider['services'] as List).map((s) => Padding(
                            padding: const EdgeInsets.only(bottom: 8.0),
                            child: Row(
                              children: [
                                const Icon(Icons.circle,
                                    size: 6, color: AppColors.deepTeal),
                                const SizedBox(width: 8),
                                Expanded(
                                    child: Text(s['name'],
                                        style: AppTextStyles.bodySmall)),
                                Text('₹${s['price']}',
                                    style: AppTextStyles.bodySmall
                                        .copyWith(fontWeight: FontWeight.w600)),
                              ],
                            ),
                          )),
                    ],
                  ],
                ),
              ),
            ],
          ],
        ),
      ),
    );
  }

  Widget _buildDetailRow(IconData icon, String label, String value) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Icon(icon, size: 18, color: AppColors.mutedText),
        const SizedBox(width: 12),
        SizedBox(
          width: 80,
          child: Text(label,
              style:
                  AppTextStyles.bodySmall.copyWith(color: AppColors.mutedText)),
        ),
        Expanded(
          child: Text(value, style: AppTextStyles.bodyMedium),
        ),
      ],
    );
  }
}
