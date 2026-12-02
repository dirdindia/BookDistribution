import { Alert, Platform } from 'react-native';

export const showAlert = (title, message = '') => {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
};

export const showConfirm = ({
  title,
  message = '',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  destructive = true,
  onConfirm,
}) => {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const ok = window.confirm(message ? `${title}\n\n${message}` : title);
    if (ok && onConfirm) {
      onConfirm();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: cancelText, style: 'cancel' },
    {
      text: confirmText,
      style: destructive ? 'destructive' : 'default',
      onPress: onConfirm,
    },
  ]);
};
