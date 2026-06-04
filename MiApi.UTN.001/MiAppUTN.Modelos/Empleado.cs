using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace MiAppUTN.Modelos
{
    public class Empleado
    {
        public int Id { get; set; }   // primary key
        public double Salario { get; set; }
        public double Comision { get; set; }
        public DateTime FechaIngreso { get; set; }

        //Relaciones
        public int PersonaId { get; set; }         // FK a persona Foreign key
        public Persona? Persona { get; set; }

        public int CargoId { get; set; }             // FK a Cargo
        public Cargo? Cargo { get; set; }


    }
}
