import 'package:flutter/material.dart';
import '../../core/network/api_client.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';

class AdminSupportTicketDetailScreen extends StatefulWidget {
  final String ticketId;

  const AdminSupportTicketDetailScreen({super.key, required this.ticketId});

  @override
  State<AdminSupportTicketDetailScreen> createState() =>
      _AdminSupportTicketDetailScreenState();
}

class _AdminSupportTicketDetailScreenState
    extends State<AdminSupportTicketDetailScreen> {
  bool _isLoading = true;
  String? _error;
  dynamic _ticket;
  bool _isUpdating = false;

  @override
  void initState() {
    super.initState();
    _fetchTicketDetails();
  }

  Future<void> _fetchTicketDetails() async {
    setState(() {
      _isLoading = true;
      _error = null;
    });

    try {
      final response = await apiClient.get('/admin/support/${widget.ticketId}');

      if (mounted) {
        setState(() {
          _ticket = response;
          _isLoading = false;
        });
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _error = 'Failed to load ticket details: $e';
          _isLoading = false;
        });
      }
    }
  }

  Future<void> _updateStatus(String newStatus) async {
    setState(() {
      _isUpdating = true;
    });

    try {
      final response = await apiClient.put(
        '/admin/support/${widget.ticketId}/status',
        body: {
          'status': newStatus,
        },
      );

      if (mounted) {
        setState(() {
          _ticket = response;
          _isUpdating = false;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('Status updated successfully')),
        );
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isUpdating = false;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Failed to update status: $e')),
        );
      }
    }
  }

  Color _getStatusColor(String status) {
    switch (status) {
      case 'NEW':
        return Colors.orange;
      case 'IN_PROGRESS':
        return Colors.blue;
      case 'RESOLVED':
        return Colors.green;
      default:
        return AppColors.textHint;
    }
  }

  Widget _buildDetailRow(String label, String value, {Color? valueColor}) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8.0),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          SizedBox(
            width: 100,
            child: Text(
              label,
              style:
                  AppTextStyles.bodyMedium.copyWith(color: AppColors.textHint),
            ),
          ),
          Expanded(
            child: Text(
              value,
              style: AppTextStyles.bodyMedium
                  .copyWith(color: valueColor ?? AppColors.textPrimary),
            ),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.surface,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              size: 20, color: AppColors.textPrimary),
          onPressed: () =>
              Navigator.pop(context, true), // Return true to refresh list
        ),
        title: Text('Ticket Details', style: AppTextStyles.headingSmall),
        centerTitle: true,
      ),
      body: _isLoading
          ? const Center(
              child: CircularProgressIndicator(color: AppColors.deepTeal))
          : _error != null
              ? Center(
                  child: Column(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(_error!, style: AppTextStyles.bodyLarge),
                      const SizedBox(height: 16),
                      ElevatedButton(
                        onPressed: _fetchTicketDetails,
                        style: ElevatedButton.styleFrom(
                            backgroundColor: AppColors.deepTeal),
                        child: Text('Retry',
                            style: AppTextStyles.button
                                .copyWith(color: AppColors.surface)),
                      )
                    ],
                  ),
                )
              : SingleChildScrollView(
                  padding: const EdgeInsets.all(24.0),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Expanded(
                                  child: Text(
                                    _ticket['type'],
                                    style: AppTextStyles.headingMedium.copyWith(
                                      color:
                                          _ticket['type'] == 'Report a Problem'
                                              ? Colors.red
                                              : AppColors.deepTeal,
                                    ),
                                  ),
                                ),
                                Container(
                                  padding: const EdgeInsets.symmetric(
                                      horizontal: 12, vertical: 6),
                                  decoration: BoxDecoration(
                                    color: _getStatusColor(_ticket['status'])
                                        .withOpacity(0.1),
                                    borderRadius: BorderRadius.circular(20),
                                  ),
                                  child: Text(
                                    _ticket['status'],
                                    style: AppTextStyles.label.copyWith(
                                      color: _getStatusColor(_ticket['status']),
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            Divider(height: 32, color: AppColors.border),
                            _buildDetailRow('Ticket ID', _ticket['id']),
                            _buildDetailRow(
                                'Created At',
                                DateTime.parse(_ticket['createdAt'])
                                    .toLocal()
                                    .toString()
                                    .split('.')[0]),
                            _buildDetailRow(
                                'Updated At',
                                DateTime.parse(_ticket['updatedAt'])
                                    .toLocal()
                                    .toString()
                                    .split('.')[0]),
                            if (_ticket['subject'] != null)
                              _buildDetailRow('Subject', _ticket['subject']),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24),
                      Text('User Information',
                          style: AppTextStyles.headingSmall),
                      const SizedBox(height: 12),
                      Container(
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            _buildDetailRow('Name', _ticket['user']['name']),
                            _buildDetailRow(
                                'Role',
                                _ticket['user']['role']
                                    .toString()
                                    .toUpperCase()),
                            _buildDetailRow('Email',
                                _ticket['user']['email'] ?? 'Not provided'),
                            _buildDetailRow('Phone', _ticket['user']['phone']),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24),
                      Text('Message', style: AppTextStyles.headingSmall),
                      const SizedBox(height: 12),
                      Container(
                        width: double.infinity,
                        padding: const EdgeInsets.all(16),
                        decoration: BoxDecoration(
                          color: AppColors.surface,
                          borderRadius: BorderRadius.circular(16),
                          border: Border.all(color: AppColors.border),
                        ),
                        child: Text(
                          _ticket['message'],
                          style: AppTextStyles.bodyLarge,
                        ),
                      ),
                      const SizedBox(height: 32),
                      Text('Update Status', style: AppTextStyles.headingSmall),
                      const SizedBox(height: 12),
                      Row(
                        children: [
                          Expanded(
                            child: _buildStatusButton('NEW', Colors.orange),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child:
                                _buildStatusButton('IN_PROGRESS', Colors.blue),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: _buildStatusButton('RESOLVED', Colors.green),
                          ),
                        ],
                      ),
                      const SizedBox(height: 32),
                    ],
                  ),
                ),
    );
  }

  Widget _buildStatusButton(String status, Color color) {
    final isSelected = _ticket['status'] == status;
    return ElevatedButton(
      style: ElevatedButton.styleFrom(
        backgroundColor: isSelected ? color : AppColors.surface,
        foregroundColor: isSelected ? Colors.white : color,
        elevation: 0,
        side: BorderSide(color: isSelected ? color : AppColors.border),
        padding: const EdgeInsets.symmetric(vertical: 12),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
      ),
      onPressed: _isUpdating || isSelected ? null : () => _updateStatus(status),
      child: Text(
        status.replaceAll('_', ' '),
        style: AppTextStyles.label.copyWith(
          color: isSelected ? Colors.white : color,
        ),
      ),
    );
  }
}
