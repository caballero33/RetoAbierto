namespace RetoAbierto.Application.Common.Helpers;

public static class DateTimeUtc
{
    public static DateTime Normalize(DateTime value) =>
        value.Kind == DateTimeKind.Unspecified
            ? DateTime.SpecifyKind(value, DateTimeKind.Utc)
            : value.ToUniversalTime();
}
