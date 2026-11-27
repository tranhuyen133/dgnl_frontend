export function getErrorMessage(err) {
  return err.response?.data?.message ?? err.message ?? 'Có lỗi xảy ra';
}
