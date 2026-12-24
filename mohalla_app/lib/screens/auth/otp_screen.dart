import 'package:flutter/material.dart';
import 'dart:async';
import '../../core/theme/app_colors.dart';
import '../../core/theme/text_styles.dart';
import '../../navigation/app_router.dart';
import '../../services/otp_service.dart';
import '../../core/constants/app_constants.dart';

class OtpScreen extends StatefulWidget {
  final String phone;
  final String role;
  // Passing other fields to complete registration after OTP
  final String? name;
  final String? email;
  final String? password;
  final String? businessName;
  final bool isLogin;

  const OtpScreen({
    super.key,
    required this.phone,
    required this.role,
    this.name,
    this.email,
    this.password,
    this.businessName,
    this.isLogin = false,
  });

  @override
  State<OtpScreen> createState() => _OtpScreenState();
}

class _OtpScreenState extends State<OtpScreen> {
  final _otpController = TextEditingController();
  final _otpService = OtpService();
  bool _isVerifying = false;
  String? _errorMessage;

  int _countdown = 30;
  Timer? _timer;
  bool _canResend = false;
  bool _isResending = false;

  @override
  void initState() {
    super.initState();
    _startTimer();
  }

  @override
  void dispose() {
    _timer?.cancel();
    _otpController.dispose();
    super.dispose();
  }

  void _startTimer() {
    setState(() {
      _countdown = 30;
      _canResend = false;
    });
    _timer?.cancel();
    _timer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (_countdown > 0) {
        setState(() => _countdown--);
      } else {
        setState(() => _canResend = true);
        timer.cancel();
      }
    });
  }

  Future<void> _resendOtp() async {
    setState(() {
      _isResending = true;
      _errorMessage = null;
    });

    try {
      final success = await _otpService.sendOtp(widget.phone);
      if (success) {
        _startTimer();
      } else {
        setState(() {
          _errorMessage = 'Failed to resend OTP. Please try again.';
        });
      }
    } catch (e) {
      setState(() {
        _errorMessage = e.toString().replaceAll('Exception: ', '');
      });
    } finally {
      setState(() {
        _isResending = false;
      });
    }
  }

  Future<void> _verifyOtp() async {
    final code = _otpController.text.trim();
    if (code.length != 6) {
      setState(() => _errorMessage = 'Please enter a 6-digit code');
      return;
    }

    setState(() {
      _isVerifying = true;
      _errorMessage = null;
    });

    try {
      final isVerified = await _otpService.verifyOtp(widget.phone, code);
      if (mounted) {
        if (isVerified) {
          // Success! Complete registration and navigate.
          if (widget.role == AppConstants.roleCustomer) {
            Navigator.pushNamedAndRemoveUntil(
                context, AppRouter.customerHome, (route) => false);
          } else {
            Navigator.pushNamedAndRemoveUntil(
                context, AppRouter.entrepreneurHome, (route) => false);
          }
        } else {
          setState(
              () => _errorMessage = 'That code is incorrect or has expired.');
        }
      }
    } catch (e) {
      if (mounted) {
        setState(
            () => _errorMessage = e.toString().replaceAll('Exception: ', ''));
      }
    } finally {
      if (mounted) {
        setState(() => _isVerifying = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        backgroundColor: AppColors.background,
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back_ios_new_rounded,
              size: 20, color: AppColors.textPrimary),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 28.0, vertical: 8.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Enter OTP',
                  style: AppTextStyles.headingLarge.copyWith(fontSize: 28)),
              const SizedBox(height: 12),
              Text(
                'A 6 digit code has been sent to\n${widget.phone}',
                style: AppTextStyles.bodyMedium
                    .copyWith(color: AppColors.textSecondary, height: 1.5),
              ),
              const SizedBox(height: 36),
              TextField(
                controller: _otpController,
                keyboardType: TextInputType.number,
                maxLength: 6,
                style: AppTextStyles.displayLarge
                    .copyWith(letterSpacing: 16.0, fontSize: 32),
                textAlign: TextAlign.center,
                decoration: InputDecoration(
                  hintText: '------',
                  counterText: '',
                  filled: true,
                  fillColor: AppColors.surface,
                  contentPadding:
                      const EdgeInsets.symmetric(horizontal: 20, vertical: 24),
                  border: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(14),
                    borderSide: BorderSide(color: AppColors.border),
                  ),
                  enabledBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(14),
                    borderSide: BorderSide(color: AppColors.border),
                  ),
                  focusedBorder: OutlineInputBorder(
                    borderRadius: BorderRadius.circular(14),
                    borderSide:
                        const BorderSide(color: AppColors.deepTeal, width: 1.5),
                  ),
                ),
                onChanged: (val) {
                  if (val.length == 6) {
                    _verifyOtp();
                  }
                  if (_errorMessage != null) {
                    setState(() => _errorMessage = null);
                  }
                },
              ),
              if (_errorMessage != null) ...[
                const SizedBox(height: 24),
                Container(
                  padding: const EdgeInsets.all(14),
                  decoration: BoxDecoration(
                    color: AppColors.errorBackground,
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.error_outline,
                          color: AppColors.error, size: 20),
                      const SizedBox(width: 10),
                      Expanded(
                          child: Text(_errorMessage!,
                              style: AppTextStyles.bodySmall
                                  .copyWith(color: AppColors.error))),
                    ],
                  ),
                ),
              ] else ...[
                const SizedBox(height: 36),
              ],
              SizedBox(
                width: double.infinity,
                height: 54,
                child: ElevatedButton(
                  onPressed: _isVerifying ? null : _verifyOtp,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: AppColors.deepTeal,
                    foregroundColor: Colors.white,
                    elevation: 0,
                    shape: RoundedRectangleBorder(
                        borderRadius: BorderRadius.circular(14)),
                  ),
                  child: _isVerifying
                      ? const SizedBox(
                          height: 20,
                          width: 20,
                          child: CircularProgressIndicator(
                              color: Colors.white, strokeWidth: 2))
                      : Text('Verify',
                          style: AppTextStyles.button.copyWith(fontSize: 16)),
                ),
              ),
              const SizedBox(height: 28),
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text('Resend Code in',
                      style: AppTextStyles.bodyMedium
                          .copyWith(color: AppColors.textSecondary)),
                  _isResending
                      ? const SizedBox(
                          height: 16,
                          width: 16,
                          child: CircularProgressIndicator(strokeWidth: 2))
                      : _canResend
                          ? GestureDetector(
                              onTap: _resendOtp,
                              child: Text('Resend Now',
                                  style: AppTextStyles.label.copyWith(
                                      color: AppColors.deepTeal,
                                      fontWeight: FontWeight.w600)),
                            )
                          : Text(
                              '${_countdown} s',
                              style: AppTextStyles.label.copyWith(
                                  color: AppColors.textPrimary,
                                  fontWeight: FontWeight.w600),
                            ),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }
}
