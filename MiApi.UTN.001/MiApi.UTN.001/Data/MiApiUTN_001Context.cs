using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using MiAppUTN.Modelos;


namespace MiApi.UTN._001.Data
{
    public class MiApiUTN_001Context : DbContext
    {
        public MiApiUTN_001Context (DbContextOptions<MiApiUTN_001Context> options)
            : base(options)
        {
        }

        public DbSet<Cargo> Cargos { get; set; } = default!;
        public DbSet<Persona> Personas { get; set; } = default!;
        public DbSet<Empleado> Empleados { get; set; } = default!;


    }
}
