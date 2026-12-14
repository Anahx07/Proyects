using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace MiAppUTN.Modelos
{
    public class Cargo
    {
        public int Id { get; set; }   // primary key
        public string Name { get; set; }
        public string Description { get; set; }


        //Relaciones
        public List<Empleado>? Empleado { get; set; }


    }
}
