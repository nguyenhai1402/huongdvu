using System.Data;
using Microsoft.Data.SqlClient;
using Microsoft.Extensions.Configuration;

namespace DAL;

public interface IDbHelper
{
    Task<List<T>> QueryAsync<T>(string procedure, Func<SqlDataReader, T> map, params SqlParameter[] parameters);
    Task<T> ReadAsync<T>(string procedure, Func<SqlDataReader, Task<T>> read, params SqlParameter[] parameters);
    Task<int> ExecuteAsync(string procedure, params SqlParameter[] parameters);
}

public class DbHelper : IDbHelper
{
    private readonly string _connectionString;

    public DbHelper(IConfiguration configuration) =>
        _connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Thiếu ConnectionStrings:DefaultConnection");

    public async Task<List<T>> QueryAsync<T>(string procedure, Func<SqlDataReader, T> map, params SqlParameter[] parameters)
    {
        await using var connection = new SqlConnection(_connectionString);
        await using var command = Create(connection, procedure, parameters);
        await connection.OpenAsync();
        await using var reader = await command.ExecuteReaderAsync();
        var list = new List<T>();
        while (await reader.ReadAsync()) list.Add(map(reader));
        return list;
    }

    // Đọc nhiều bảng kết quả (NextResultAsync)
    public async Task<T> ReadAsync<T>(string procedure, Func<SqlDataReader, Task<T>> read, params SqlParameter[] parameters)
    {
        await using var connection = new SqlConnection(_connectionString);
        await using var command = Create(connection, procedure, parameters);
        await connection.OpenAsync();
        await using var reader = await command.ExecuteReaderAsync();
        return await read(reader);
    }

    // Lệnh ghi nhiều bảng: đặt BEGIN TRAN ... COMMIT trong stored procedure
    public async Task<int> ExecuteAsync(string procedure, params SqlParameter[] parameters)
    {
        await using var connection = new SqlConnection(_connectionString);
        await using var command = Create(connection, procedure, parameters);
        await connection.OpenAsync();
        return await command.ExecuteNonQueryAsync();
    }

    private static SqlCommand Create(SqlConnection connection, string procedure, SqlParameter[] parameters)
    {
        var command = new SqlCommand(procedure, connection) { CommandType = CommandType.StoredProcedure };
        command.Parameters.AddRange(parameters);
        return command;
    }
}
