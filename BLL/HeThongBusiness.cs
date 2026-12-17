using DAL;
using Model;

namespace BLL;

public interface IHeThongBusiness
{
    Task<TrangThaiHeThong> KiemTraAsync();
}

public class HeThongBusiness : IHeThongBusiness
{
    private readonly IHeThongRepository _repository;
    public HeThongBusiness(IHeThongRepository repository) => _repository = repository;

    public Task<TrangThaiHeThong> KiemTraAsync() => _repository.KiemTraAsync();
}
