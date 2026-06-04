using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace MiAppUTN.Modelos
{
    public class Persona
    {
        public int Id { get; set; }      // clave primaria, 


        public string Nombre { get; set; }
        public string Apellido { get; set; }
        public string Email { get; set; }
        public string Telefono { get; set; }
        public string Direccion {  get; set; }


        // relaciones
        public Empleado? Empleado { get; set; }
    }
}
