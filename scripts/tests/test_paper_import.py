import copy
import importlib.util
import unittest
from pathlib import Path
spec = importlib.util.spec_from_file_location('import_papers', Path(__file__).parents[1]/'import-papers.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
class ImportTest(unittest.TestCase):
    def setUp(self):
        self.paper = dict(id='arxiv:2001.00001', arxivId='2001.00001', title='Example paper', authors=['A. Researcher'], date='2020-01-01', dateLabel='1 January 2020', abstract='Abstract', abstractSource='https://arxiv.org/abs/2001.00001', keywords=[], provenance={'origin':'test'})
        self.data = {'schemaVersion':1,'papers':[self.paper]}
    def test_repeat_is_idempotent(self):
        result,added,skipped=module.merge(self.data,self.data)
        self.assertEqual(result,self.data)
        self.assertEqual(added,[])
        self.assertEqual(skipped,[self.paper['id']])
    def test_arxiv_alias_preserves_existing_record(self):
        alias={**self.paper,'id':'paper:alias','title':'Updated title'}
        result,added,_=module.merge(self.data,{'schemaVersion':1,'papers':[alias]})
        self.assertEqual(result,self.data)
        self.assertEqual(added,[])
    def test_same_title_different_identifier_requires_review(self):
        other={**self.paper,'id':'arxiv:2001.00002','arxivId':'2001.00002'}
        with self.assertRaisesRegex(ValueError,'review'):
            module.merge(self.data,{'schemaVersion':1,'papers':[other]})
    def test_missing_abstract_rejected(self):
        with self.assertRaises(ValueError):
            module.validate({**self.paper,'abstract':''})
if __name__=='__main__':unittest.main()
