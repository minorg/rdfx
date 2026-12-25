export { builder as default } from "./builder.js";

import {
  $Object,
  owl_Ontology,
  rdf_Property,
  rdf_Statement,
  rdfs_Class,
  sh_NodeShape,
  sh_PropertyGroup,
  sh_PropertyShape,
  sh_Shape,
  shaclmate_Operation,
  shaclmate_OperationError,
  shaclmate_OperationErrorHttpBinding,
  shaclmate_OperationHttpBinding,
  shaclmate_OperationInput,
  shaclmate_OperationInputHttpBinding,
  shaclmate_OperationOutput,
  shaclmate_OperationOutputHttpBinding,
  shaclmate_Service,
  skos_Concept,
  skos_ConceptScheme,
} from "./shapes.js";

export import $Object = $Object;

export namespace rdf {
  export import Property = rdf_Property;
  export import Statement = rdf_Statement;
}

export namespace rdfs {
  export import Class = rdfs_Class;
}

export namespace owl {
  export import Ontology = owl_Ontology;
}

export namespace sh {
  export import NodeShape = sh_NodeShape;
  export import PropertyGroup = sh_PropertyGroup;
  export import PropertyShape = sh_PropertyShape;
  export import Shape = sh_Shape;
}

export namespace shaclmate {
  export import Operation = shaclmate_Operation;
  export import OperationError = shaclmate_OperationError;
  export import OperationErrorHttpBinding = shaclmate_OperationErrorHttpBinding;
  export import OperationHttpBinding = shaclmate_OperationHttpBinding;
  export import OperationInput = shaclmate_OperationInput;
  export import OperationInputHttpBinding = shaclmate_OperationInputHttpBinding;
  export import OperationOutput = shaclmate_OperationOutput;
  export import OperationOutputHttpBinding = shaclmate_OperationOutputHttpBinding;
  export import Service = shaclmate_Service;
}

export namespace skos {
  export import Concept = skos_Concept;
  export import ConceptScheme = skos_ConceptScheme;
}

export * from "./toRdfDataset.js";
export const toRdfResource = $Object.toRdfResource;
export * from "./toRdfString.js";
