import Swal from 'sweetalert2';

export const showSuccess = (title, text = '') =>
  Swal.fire({
    icon: 'success',
    title,
    text,
    confirmButtonColor: '#4f46e5',
    timer: 2600,
    timerProgressBar: true,
  });

export const showError = (title, text = '') =>
  Swal.fire({
    icon: 'error',
    title: title || 'Something went wrong',
    text,
    confirmButtonColor: '#4f46e5',
  });

export const showConfirm = async ({
  title = 'Are you sure?',
  text = '',
  confirmText = 'Yes, proceed',
  danger = false,
}) => {
  const result = await Swal.fire({
    icon: 'warning',
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: 'Cancel',
    confirmButtonColor: danger ? '#e11d48' : '#4f46e5',
    cancelButtonColor: '#64748b',
  });
  return result.isConfirmed;
};

export const showToast = (title, icon = 'success') =>
  Swal.fire({
    toast: true,
    position: 'top-end',
    icon,
    title,
    showConfirmButton: false,
    timer: 2500,
    timerProgressBar: true,
  });
