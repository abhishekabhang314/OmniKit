// Days until the next birthday (0 when it is today). In a shorter month the
// birthday is the month's last day (29 Feb → 28 Feb), as in the backend.
export function daysToBirthday(dob, today) {
  const birthday = year => {
    const lastDay = new Date(year, dob.getMonth() + 1, 0).getDate()
    return new Date(year, dob.getMonth(), Math.min(dob.getDate(), lastDay))
  }
  let next = birthday(today.getFullYear())
  if (next < today) next = birthday(today.getFullYear() + 1)
  return Math.round((next - today) / 864e5)
}
